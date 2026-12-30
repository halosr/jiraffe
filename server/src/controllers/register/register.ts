import AppDataSrc from "@/config/db.conf";
import env from "@/config/env";
import { User } from "@/models/user";
import { ApiError } from "@/utils/error";
import { requireText } from "@/utils/validate";
import bcrypt from "bcrypt";
import { Request, Response } from "express";

export async function registerUser(req: Request, res: Response) {
    const name = requireText(req.body?.name, "Name", 100);
    // rooms.created_by and stories.created_by hold at most 150 characters
    const email = requireText(req.body?.email, "Email", 150);
    const { password } = req.body;
    if (!/^\S+@\S+\.\S+$/.test(email)) {
        throw new ApiError(400, "Enter a valid email address", "The email address is malformed");
    }
    if (typeof password !== "string" || password.length < 8) {
        throw new ApiError(400, "Password must be at least 8 characters", "The password is missing or too short");
    }

    const userRepo = AppDataSrc.getRepository(User);
    if (await userRepo.existsBy({ email })) {
        throw new ApiError(409, "User already exists", "This user is already registered on our database");
    }

    // This endpoint is public, so the role is never taken from the request.
    const newUser = userRepo.create({
        name,
        email,
        password: await bcrypt.hash(password, env.saltRounds),
        role: "USER",
        createdBy: email,
    });
    const { password: _, ...responseData } = await userRepo.save(newUser);
    res.status(201).json({ status: "success", msg: "User registered successfully", data: responseData });
}
