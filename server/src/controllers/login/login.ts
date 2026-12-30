import AppDataSrc from "@/config/db.conf";
import { User } from "@/models/user";
import { ApiError } from "@/utils/error";
import { generateJwt } from "@/utils/token";
import { requireText } from "@/utils/validate";
import bcrypt from "bcrypt";
import { Request, Response } from "express";

export async function login(req: Request, res: Response) {
    const email = requireText(req.body?.email, "Email");
    const { password } = req.body;
    if (typeof password !== "string" || !password) {
        throw new ApiError(400, "Password is required", "Required fields are missing in the request body");
    }

    const user = await AppDataSrc.getRepository(User).findOneBy({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new ApiError(401, "Invalid credentials", "You have entered invalid email or password");
    }

    const { password: _, ...userData } = user;
    const responseData = { ...userData, token: generateJwt(user) };
    res.status(200).json({ status: "success", msg: "User logged in successfully", data: responseData });
}
