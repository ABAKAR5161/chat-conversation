import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, expect, it } from "vitest";
import Message from "../src/models/message.model.js";
import { createUser, startTestServer } from "./helpers.js";

let app, awa, binta, coumba;
beforeAll(async () => {
    app = await startTestServer();
    awa = await createUser(app.server, "awa");
    binta = await createUser(app.server, "binta");
    coumba = await createUser(app.server, "coumba");
});
afterAll(() => app.stop());

const send = (from, toId, message) =>
    request(app.server).post(`/api/messages/send/${toId}`).set("Cookie", from.cookie).send({ message });
const read = (reader, otherId, query = {}) =>
    request(app.server).get(`/api/messages/${otherId}`).query(query).set("Cookie", reader.cookie);

it("partage la conversation entre les deux participants seulement", async () => {
    await send(awa, binta.id, " Salut ").expect(201);
    await send(binta, awa.id, "Bonjour").expect(201);

    for (const [reader, other] of [[awa, binta], [binta, awa]]) {
        const { body } = await read(reader, other.id).expect(200);
        expect(body.messages.map(({ message }) => message)).toEqual(["Salut", "Bonjour"]);
        expect(body.hasMore).toBe(false);
    }
    const outsider = await read(coumba, awa.id).expect(200);
    expect(outsider.body.messages).toEqual([]);
});

it("exige une session", async () => {
    await request(app.server).get(`/api/messages/${binta.id}`).expect(401);
    await request(app.server).post(`/api/messages/send/${binta.id}`).send({ message: "x" }).expect(401);
});

it("refuse les envois invalides", async () => {
    await send(awa, "pas-un-id", "x").expect(400);
    await send(awa, awa.id, "x").expect(400);
    await send(awa, binta.id, "   ").expect(400);
    await send(awa, binta.id, { $gt: "" }).expect(400);
    await send(awa, binta.id, "a".repeat(2001)).expect(400);
    await send(awa, new mongoose.Types.ObjectId().toString(), "x").expect(404);
});

it("pagine du plus récent au plus ancien, sans trou ni doublon", async () => {
    await Message.insertMany(Array.from({ length: 60 }, (_, index) => ({
        senderId: index % 2 ? awa.id : coumba.id,
        receiverId: index % 2 ? coumba.id : awa.id,
        message: `m${index}`,
    })));

    const recent = (await read(awa, coumba.id).expect(200)).body;
    expect(recent.messages).toHaveLength(50);
    expect(recent.hasMore).toBe(true);

    const older = (await read(awa, coumba.id, { before: recent.messages[0]._id }).expect(200)).body;
    expect(older.hasMore).toBe(false);
    expect([...older.messages, ...recent.messages].map(({ message }) => message))
        .toEqual(Array.from({ length: 60 }, (_, index) => `m${index}`));

    await read(awa, coumba.id, { before: "x" }).expect(400);
});
