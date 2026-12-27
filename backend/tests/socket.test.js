import request from "supertest";
import { io as connectClient } from "socket.io-client";
import { afterAll, afterEach, beforeAll, expect, it } from "vitest";
import { createUser, startTestServer } from "./helpers.js";

let app, awa, binta, coumba;
const clients = [];

beforeAll(async () => {
    app = await startTestServer();
    awa = await createUser(app.server, "awa");
    binta = await createUser(app.server, "binta");
    coumba = await createUser(app.server, "coumba");
});
afterEach(() => { clients.splice(0).forEach((client) => client.close()); });
afterAll(() => app.stop());

const once = (client, event) => new Promise((resolve) => client.once(event, resolve));

function open({ cookie, query } = {}) {
    const client = connectClient(app.url, {
        forceNew: true,
        reconnection: false,
        query,
        extraHeaders: cookie ? { cookie } : {},
    });
    clients.push(client);
    client.received = [];
    client.on("newMessage", ({ message }) => client.received.push(message));
    client.on("getOnLineUsers", (users) => { client.online = users; });
    return client;
}

async function openConnected(user, query) {
    const client = open({ cookie: user.cookie, query });
    await once(client, "getOnLineUsers");
    return client;
}

const send = (from, toId, message) =>
    request(app.server).post(`/api/messages/send/${toId}`).set("Cookie", from.cookie).send({ message }).expect(201);

it("refuse une connexion sans session, même avec un userId fourni", async () => {
    const error = await once(open({ query: { userId: binta.id } }), "connect_error");
    expect(error.message).toBe("Non autorisé");
});

it("refuse un jeton falsifié", async () => {
    const error = await once(open({ cookie: "jwt=faux" }), "connect_error");
    expect(error.message).toBe("Non autorisé");
});

it("empêche de recevoir les messages d'un autre en se faisant passer pour lui", async () => {
    const victim = await openConnected(binta);
    const attacker = await openConnected(coumba, { userId: binta.id });

    const secretArrived = once(victim, "newMessage");
    await send(awa, binta.id, "secret");
    await secretArrived;

    // Ce second message prouve que l'attaquant est bien à l'écoute et a dépassé le premier.
    const ownArrived = once(attacker, "newMessage");
    await send(awa, coumba.id, "pour coumba");
    await ownArrived;
    expect(attacker.received).toEqual(["pour coumba"]);
});

it("livre le message à tous les onglets du destinataire et de l'expéditeur", async () => {
    const tabs = [await openConnected(binta), await openConnected(binta), await openConnected(awa)];
    const arrivals = tabs.map((tab) => once(tab, "newMessage"));
    await send(awa, binta.id, "partout");
    const messages = await Promise.all(arrivals);
    expect(messages.map(({ message }) => message)).toEqual(["partout", "partout", "partout"]);
});

it("garde l'utilisateur en ligne tant qu'un onglet reste ouvert", async () => {
    const observer = await openConnected(awa);
    const first = await openConnected(binta);
    const second = await openConnected(binta);

    first.close();
    await openConnected(coumba); // Provoque une nouvelle diffusion de la liste.
    await expect.poll(() => observer.online).toEqual(expect.arrayContaining([binta.id, coumba.id]));

    second.close();
    await expect.poll(() => observer.online).not.toContain(binta.id);
});

it("ferme à la déconnexion les sockets de cette session seulement", async () => {
    const loginResponse = await request(app.server).post("/api/auth/login")
        .send({ email: "binta@exemple.com", password: "motdepasse123" }).expect(200);
    const phone = { cookie: loginResponse.headers["set-cookie"][0].split(";")[0] };

    const computerTab = await openConnected(binta);
    const phoneTab = await openConnected(phone);

    const closed = once(phoneTab, "disconnect");
    await request(app.server).post("/api/auth/logout").set("Cookie", phone.cookie).expect(200);
    await closed;
    expect(computerTab.connected).toBe(true);
});
