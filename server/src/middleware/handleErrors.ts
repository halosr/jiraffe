import { ApiError } from "@/utils/error";
import { NextFunction, Request, Response } from "express";

export function handleNotFound(req: Request, res: Response) {
    throw new ApiError(404, "Route not found", `${req.method} ${req.path} does not exist`);
}

// Express recognises error handlers by their four parameters. Express 5 also routes rejected async handlers here.
export function handleErrors(error: any, req: Request, res: Response, next: NextFunction) {
    if (res.headersSent) {
        return next(error);
    }
    if (error instanceof ApiError) {
        return res
            .status(error.statusCode)
            .json({ status: "failure", msg: error.message, data: { description: error.description } });
    }
    // body-parser errors, such as malformed JSON
    if (error?.expose && error.statusCode >= 400 && error.statusCode < 500) {
        return res
            .status(error.statusCode)
            .json({ status: "failure", msg: "Invalid request body", data: { description: error.type } });
    }
    console.error(error);
    res.status(500).json({ status: "failure", msg: "Internal Server Error", data: null });
}
