import express from "express";
import { rateLimit } from "express-rate-limit";
import { login, logout, signup } from "../controllers/auth.controller.js";
import { optionalProtectRoute } from "../middlewares/protectRoute.js";

const createLimiter = (limit) => rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Trop de tentatives. Réessayez dans 15 minutes." },
});

export default function createAuthRouter({ authLimit }) {
    const router = express.Router();

    // Compteurs séparés : se tromper à l'inscription ne bloque pas la connexion.
    router.post("/signup", createLimiter(authLimit), signup);
    router.post("/login", createLimiter(authLimit), login);
    router.post("/logout", optionalProtectRoute, logout);

    return router;
}
