import { authenticateToken } from "../utils/authenticateToken.js";

function readToken(req) {
    if (req.cookies?.jwt) return req.cookies.jwt;

    const authHeader = req.headers.authorization;
    return authHeader?.startsWith("Bearer ") ? authHeader.slice("Bearer ".length) : null;
}

export async function optionalProtectRoute(req, res, next) {
    req.token = readToken(req);
    req.user = await authenticateToken(req.token);
    next();
}

export async function protectRoute(req, res, next) {
    req.token = readToken(req);
    req.user = await authenticateToken(req.token);

    if (!req.user) {
        return res.status(401).json({ message: "Session expirée ou invalide. Reconnectez-vous." });
    }
    next();
}
