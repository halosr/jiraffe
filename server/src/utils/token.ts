import jwt, { TokenExpiredError } from "jsonwebtoken";
import env from "@/config/env";
import { ApiError } from "@/utils/error";

export interface AuthUser {
    uid: string;
    email: string;
    name: string;
    role: string;
}

export function generateJwt({ uid, email, name, role }: AuthUser): string {
    return jwt.sign({ uid, email, name, role }, env.tokenSecret, { expiresIn: env.tokenExpiresIn });
}

export function verifyJwt(token: string): AuthUser {
    try {
        const { uid, email, name, role } = jwt.verify(token, env.tokenSecret) as AuthUser;
        return { uid, email, name, role };
    } catch (error) {
        if (error instanceof TokenExpiredError) {
            throw new ApiError(401, "Expired session token", "The session token is expired");
        }
        throw new ApiError(401, "Invalid session token", "The session token is invalid");
    }
}

export function extractJwt(token: string): AuthUser {
    return verifyJwt(token);
}
