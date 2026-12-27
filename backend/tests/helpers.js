import { randomUUID } from "node:crypto";
import http from "node:http";
import mongoose from "mongoose";
import request from "supertest";
import { inject } from "vitest";
import { createApp } from "../src/app.js";
import User from "../src/models/auth.model.js";
import { initSocket } from "../src/socket/socket.js";

process.env.JWT_SECRET = "secret-de-test";

export const PASSWORD = "motdepasse123";

export async function startTestServer(options = {}) {
    await mongoose.connect(inject("mongoUri"), { dbName: `test-${randomUUID()}` });
    await User.init(); // Attend la création de l'index unique sur l'email.

    const server = http.createServer(createApp({ authLimit: 1000, ...options }));
    const io = initSocket(server);
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

    return {
        server,
        url: `http://127.0.0.1:${server.address().port}`,
        stop: async () => {
            await io.close();
            await mongoose.connection.dropDatabase();
            await mongoose.disconnect();
        },
    };
}

export const signupBody = (name, overrides = {}) => ({
    userName: name,
    fullName: `${name} Test`,
    email: `${name}@exemple.com`,
    password: PASSWORD,
    confirmPassword: PASSWORD,
    gender: "female",
    ...overrides,
});

export async function createUser(server, name) {
    const response = await request(server).post("/api/auth/signup").send(signupBody(name)).expect(201);
    return {
        id: response.body.authUser._id,
        cookie: response.headers["set-cookie"][0].split(";")[0],
    };
}
