import { readFileSync } from "fs";
import path from "path";
import { AddressInfo } from "net";
import { Client } from "pg";
import { io as connect, Socket } from "socket.io-client";

// Set before the app is imported. dotenv never overrides variables that already exist.
// Each test file has its own database, so the files can run in parallel.
const testDatabase = `jiraffe_test_${path.basename(process.argv[1]).split(".")[0]}`;
process.env.DB_NAME = testDatabase;
process.env.TOKEN_SIGN_SECRET = "test-secret";
process.env.PASSWORD_SALT = "4";
process.env.DB_LOGGING = "false";

export async function startApp() {
    const { default: env } = await import("@/config/env");
    const { default: AppDataSrc } = await import("@/config/db.conf");
    const { createAppServer } = await import("@/app");

    const { host, port, username: user, password, database } = env.db;
    if (database !== testDatabase) {
        throw new Error(`Refusing to run tests against ${database}`);
    }
    const admin = new Client({ host, port, user, password, database: "postgres" });
    await admin.connect();
    const { rowCount } = await admin.query("SELECT 1 FROM pg_database WHERE datname = $1", [database]);
    if (!rowCount) {
        await admin.query(`CREATE DATABASE ${database}`);
    }
    await admin.end();

    await AppDataSrc.initialize();
    await AppDataSrc.query(readFileSync(path.join(__dirname, "../db/schema.sql"), "utf8"));
    await AppDataSrc.query("TRUNCATE stories, rooms, users RESTART IDENTITY CASCADE");

    const { server, io } = createAppServer();
    await new Promise<void>((resolve) => server.listen(0, resolve));
    const url = `http://localhost:${(server.address() as AddressInfo).port}`;

    async function request(method: string, route: string, options: { token?: string; body?: unknown } = {}) {
        const response = await fetch(url + route, {
            method,
            headers: {
                "Content-Type": "application/json",
                ...(options.token && { Authorization: `Bearer ${options.token}` }),
            },
            body: options.body === undefined ? undefined : JSON.stringify(options.body),
        });
        return { status: response.status, body: (await response.json()) as any };
    }

    async function signUp(name: string): Promise<{ token: string; uid: string; email: string }> {
        const credentials = { email: `${name}@example.com`, password: "password123" };
        await request("POST", "/register", { body: { name, ...credentials } });
        const { body } = await request("POST", "/login", { body: credentials });
        return body.data;
    }

    const sockets: Socket[] = [];

    /** A socket that remembers the latest state, like the board does. */
    function openSocket(token?: string) {
        const socket = connect(url, { transports: ["websocket"], auth: { token }, forceNew: true, reconnection: false });
        sockets.push(socket);
        const latest: { session?: any; room?: any } = {};
        socket.on("session", (session) => (latest.session = session));
        socket.on("room", (room) => (latest.room = room));
        const send = (event: string, payload: unknown = {}) =>
            socket.timeout(2000).emitWithAck(event, payload) as Promise<{ ok: boolean; msg?: string }>;
        return { socket, latest, send };
    }

    async function stop() {
        sockets.forEach((socket) => socket.disconnect());
        await io.close();
        await AppDataSrc.destroy();
    }

    return { request, signUp, openSocket, stop };
}

export async function waitFor(condition: () => unknown) {
    const deadline = Date.now() + 2000;
    while (!condition()) {
        if (Date.now() > deadline) {
            throw new Error(`Timed out waiting for ${condition}`);
        }
        await new Promise((resolve) => setTimeout(resolve, 10));
    }
}
