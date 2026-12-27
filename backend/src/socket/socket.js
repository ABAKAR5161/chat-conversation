import cookieParser from "cookie-parser";
import { Server } from "socket.io";
import { authenticateToken } from "../utils/authenticateToken.js";

let io = null;
const connectionCounts = new Map(); // userId -> nombre d'onglets connectés
const parseCookies = cookieParser();

const userRoom = (userId) => `user:${userId}`;
const sessionRoom = (token) => `session:${token}`;
const onlineUsers = () => [...connectionCounts.keys()];

// L'identité vient du cookie signé, jamais d'une valeur envoyée par le client.
async function authenticateSocket(socket, next) {
    try {
        const { request } = socket;
        await new Promise((resolve) => parseCookies(request, {}, resolve));

        const token = request.cookies?.jwt;
        const user = await authenticateToken(token);
        if (!user) return next(new Error("Non autorisé"));

        socket.data.userId = user._id.toString();
        socket.data.token = token;
        return next();
    } catch (error) {
        console.error("Erreur d'authentification Socket.IO", error);
        return next(new Error("Erreur interne du serveur"));
    }
}

function handleConnection(socket) {
    const { userId, token } = socket.data;
    socket.join([userRoom(userId), sessionRoom(token)]);
    connectionCounts.set(userId, (connectionCounts.get(userId) ?? 0) + 1);
    io.emit("getOnLineUsers", onlineUsers());

    socket.on("disconnect", () => {
        const remaining = connectionCounts.get(userId) - 1;
        if (remaining > 0) {
            connectionCounts.set(userId, remaining);
            return;
        }
        connectionCounts.delete(userId);
        io.emit("getOnLineUsers", onlineUsers());
    });
}

export function initSocket(server) {
    connectionCounts.clear();
    io = new Server(server);
    io.use(authenticateSocket);
    io.on("connection", handleConnection);
    return io;
}

export function emitToUsers(userIds, event, payload) {
    io?.to(userIds.map(userRoom)).emit(event, payload);
}

export function disconnectSession(token) {
    io?.in(sessionRoom(token)).disconnectSockets(true);
}
