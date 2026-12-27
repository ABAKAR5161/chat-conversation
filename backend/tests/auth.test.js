import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import User from "../src/models/auth.model.js";
import { createUser, PASSWORD, signupBody, startTestServer } from "./helpers.js";

let app;
beforeAll(async () => { app = await startTestServer(); });
afterAll(() => app.stop());

const signup = (body) => request(app.server).post("/api/auth/signup").send(body);
const login = (body) => request(app.server).post("/api/auth/login").send(body);

describe("inscription", () => {
    it("crée le compte avec un cookie protégé, sans exposer ni stocker de confirmation", async () => {
        const response = await signup(signupBody("awa")).expect(201);

        expect(response.headers["set-cookie"][0]).toMatch(/HttpOnly.*SameSite=Strict/);
        expect(response.body.authUser).not.toHaveProperty("password");

        const stored = await User.collection.findOne({ email: "awa@exemple.com" });
        expect(stored).not.toHaveProperty("confirmPassword");
        expect(stored.password).not.toBe(PASSWORD);
    });

    it("refuse un email déjà utilisé, même avec une autre casse", async () => {
        await createUser(app.server, "doublon");
        await signup(signupBody("autre", { email: "DOUBLON@exemple.com" })).expect(409);
    });

    it("ne crée qu'un compte lors de deux inscriptions simultanées", async () => {
        const responses = await Promise.all([signup(signupBody("course")), signup(signupBody("course"))]);
        expect(responses.map((response) => response.status).sort()).toEqual([201, 409]);
    });

    it.each([
        ["champ manquant", { userName: "  " }],
        ["email non textuel", { email: { $gt: "" } }],
        ["email invalide", { email: "pas-un-email" }],
        ["genre inconnu", { gender: "x" }],
        ["mot de passe court", { password: "court", confirmPassword: "court" }],
        ["mot de passe de plus de 72 octets", { password: "é".repeat(40), confirmPassword: "é".repeat(40) }],
        ["confirmation différente", { confirmPassword: "autrechose" }],
        ["nom trop long", { userName: "a".repeat(31) }],
    ])("refuse : %s", async (_, overrides) => {
        const response = await signup(signupBody("invalide", overrides)).expect(400);
        expect(response.body.message).toBeTruthy();
    });

    it("répond 400 à un corps absent ou illisible", async () => {
        await request(app.server).post("/api/auth/signup").expect(400);
        await request(app.server).post("/api/auth/signup")
            .set("Content-Type", "application/json").send("{oups").expect(400);
    });
});

describe("connexion", () => {
    beforeAll(() => createUser(app.server, "binta"));

    it("ouvre une session", async () => {
        const response = await login({ email: " BINTA@exemple.com ", password: PASSWORD }).expect(200);
        expect(response.body.authUser.userName).toBe("binta");
    });

    it("donne la même réponse 401 pour un mauvais mot de passe et un email inconnu", async () => {
        const wrong = await login({ email: "binta@exemple.com", password: "mauvais123" }).expect(401);
        const unknown = await login({ email: "inconnu@exemple.com", password: "mauvais123" }).expect(401);
        expect(wrong.body).toEqual(unknown.body);
        expect(wrong.headers["set-cookie"]).toBeUndefined();
    });

    it("refuse une injection NoSQL", async () => {
        await login({ email: { $gt: "" }, password: { $gt: "" } }).expect(400);
    });
});

describe("session", () => {
    it("renvoie l'utilisateur connecté, ou null", async () => {
        const user = await createUser(app.server, "coumba");
        const connected = await request(app.server).get("/api/users/checkAuth").set("Cookie", user.cookie);
        expect(connected.body.authUser._id).toBe(user.id);

        const anonymous = await request(app.server).get("/api/users/checkAuth").expect(200);
        expect(anonymous.body.authUser).toBeNull();
    });

    it("refuse un jeton falsifié", async () => {
        await request(app.server).get("/api/users").set("Cookie", "jwt=faux").expect(401);
    });

    it("liste les autres utilisateurs sans leur email", async () => {
        const user = await createUser(app.server, "dado");
        const { body } = await request(app.server).get("/api/users").set("Cookie", user.cookie).expect(200);
        expect(body.length).toBeGreaterThan(0);
        expect(body.some(({ _id }) => _id === user.id)).toBe(false);
        for (const other of body) {
            expect(Object.keys(other).sort()).toEqual(["_id", "fullName", "gender", "userName"]);
        }
    });
});

describe("serveur", () => {
    it("indique son état et protège les réponses", async () => {
        const response = await request(app.server).get("/api/health").expect(200);
        expect(response.headers["content-security-policy"]).toContain("default-src 'self'");
    });

    it("répond en JSON à une route API inconnue", async () => {
        const response = await request(app.server).get("/api/inconnue").expect(404);
        expect(response.body.message).toBe("Route introuvable.");
    });
});
