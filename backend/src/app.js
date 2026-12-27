import path from "node:path";
import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import mongoose from "mongoose";
import { errorHandler, notFound } from "./middlewares/errorHandler.js";
import createAuthRouter from "./routes/auth.route.js";
import messageRoute from "./routes/message.route.js";
import userRoute from "./routes/user.route.js";

const DEFAULT_DIST = fileURLToPath(new URL("../../frontend/dist", import.meta.url));

export function createApp({ authLimit = 20, distDir = DEFAULT_DIST } = {}) {
    const app = express();

    if (process.env.NODE_ENV === "production") {
        // Render place un proxy devant l'application : nécessaire pour connaître la vraie IP.
        app.set("trust proxy", 1);
    }

    app.use(helmet({
        contentSecurityPolicy: {
            // Render redirige déjà HTTP vers HTTPS ; cette directive casserait un test local en HTTP.
            directives: { upgradeInsecureRequests: null },
        },
    }));
    app.use(express.json({ limit: "20kb" }));
    app.use(cookieParser());

    app.get("/api/health", (req, res) => {
        const isReady = mongoose.connection.readyState === mongoose.ConnectionStates.connected;
        res.status(isReady ? 200 : 503).json({ status: isReady ? "ok" : "indisponible" });
    });
    app.use("/api/auth", createAuthRouter({ authLimit }));
    app.use("/api/messages", messageRoute);
    app.use("/api/users", userRoute);
    app.use("/api", notFound);

    app.use(express.static(distDir));
    app.get("/{*splat}", (req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
    });

    app.use(errorHandler);
    return app;
}
