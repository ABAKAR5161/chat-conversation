import request from "supertest";
import { afterAll, beforeAll, expect, it } from "vitest";
import { startTestServer } from "./helpers.js";

let app;
beforeAll(async () => { app = await startTestServer({ authLimit: 2 }); });
afterAll(() => app.stop());

it("bloque les tentatives de connexion répétées", async () => {
    const attempt = () => request(app.server).post("/api/auth/login")
        .send({ email: "a@exemple.com", password: "mauvais123" });

    await attempt().expect(401);
    await attempt().expect(401);
    const blocked = await attempt().expect(429);
    expect(blocked.body.message).toMatch(/Trop de tentatives/);
});
