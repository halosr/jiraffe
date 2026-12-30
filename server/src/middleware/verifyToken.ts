import { ApiError } from "@/utils/error";
import { AuthUser, verifyJwt } from "@/utils/token";
import { NextFunction, Request, Response } from "express";

export function verifyToken(req: Request, res: Response, next: NextFunction) {
    const [scheme, token] = (req.headers.authorization || "").split(" ");
    if (scheme !== "Bearer" || !token) {
        throw new ApiError(401, "Missing session token", "The required authentication headers are missing");
    }
    res.locals.user = verifyJwt(token);
    next();
}

/** The user set by verifyToken. Only call it from routes behind that middleware. */
export function currentUser(res: Response): AuthUser {
    return res.locals.user;
}
