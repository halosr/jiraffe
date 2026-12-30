import AppDataSrc from "@/config/db.conf";
import { Story } from "@/models/story";
import { requireRoomId } from "@/utils/validate";
import { Request, Response } from "express";

export async function getStories(req: Request, res: Response) {
    const where = req.query.roomId === undefined ? {} : { roomId: requireRoomId(req.query.roomId) };
    const stories = await AppDataSrc.getRepository(Story).find({ where, order: { createdAt: "ASC", id: "ASC" } });
    res.status(200).json({ status: "success", msg: "Stories fetched successfully", data: stories });
}
