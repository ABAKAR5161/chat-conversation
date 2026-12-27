import jwt from "jsonwebtoken";
import User from "../models/auth.model.js";

// Retourne l'utilisateur lié au jeton, ou null si le jeton est absent, invalide ou expiré.
// Partagé par l'API HTTP et Socket.IO. Les pannes de base de données remontent à l'appelant.
export async function authenticateToken(token) {
    if (!token) return null;

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    } catch {
        return null;
    }

    return User.findById(decoded.userId).select("-password");
}
