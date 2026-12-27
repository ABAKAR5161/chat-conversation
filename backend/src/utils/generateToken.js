import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";

const SESSION_SECONDS = 15 * 24 * 60 * 60; // 15 jours

export const cookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
});

const generateToken = (userId, res) => {
    // jwtid rend chaque session unique, même pour deux connexions simultanées.
    const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn: SESSION_SECONDS,
        jwtid: randomUUID(),
    });

    return res.cookie("jwt", token, {
        ...cookieOptions(),
        maxAge: SESSION_SECONDS * 1000,
    });
};

export default generateToken;
