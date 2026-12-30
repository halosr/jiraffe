import dotenv from "dotenv";

// Loaded here, not in server.ts, so the values exist before any module that reads them is evaluated.
dotenv.config({ quiet: true });

function required(name: string): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Missing required environment variable ${name}. See server/.env.example`);
    }
    return value;
}

const clientOrigin = process.env.CLIENT_ORIGIN || "*";

const env = {
    port: Number(process.env.PORT) || 3000,
    clientOrigin: clientOrigin === "*" ? "*" : clientOrigin.split(",").map((origin) => origin.trim()),
    db: {
        host: process.env.DB_HOST || "localhost",
        port: Number(process.env.DB_PORT) || 5432,
        username: process.env.DB_USER || "postgres",
        password: process.env.DB_PASSWORD || "postgres",
        database: process.env.DB_NAME || "jiraffe",
        logging: process.env.DB_LOGGING === "true",
    },
    saltRounds: Number(process.env.PASSWORD_SALT) || 10,
    tokenSecret: required("TOKEN_SIGN_SECRET"),
    tokenExpiresIn: Number(process.env.TOKEN_EXPIRE_DURATION) || 3600,
};

export default env;
