import cors from "cors";
import express from "express";
import http from "http";
import { Server } from "socket.io";

import env from "@/config/env";
import { handleErrors, handleNotFound } from "@/middleware/handleErrors";
import appRouter from "@/routes/index";
import registerSockets from "@/sockets";

export function createAppServer(): { server: http.Server; io: Server } {
    const app = express();
    app.use(cors({ origin: env.clientOrigin }));
    app.use(express.json());
    app.use(appRouter);
    app.use(handleNotFound);
    app.use(handleErrors);

    const server = http.createServer(app);
    const io = new Server(server, { cors: { origin: env.clientOrigin } });
    registerSockets(io);

    return { server, io };
}
