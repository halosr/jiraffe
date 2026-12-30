import AppDataSrc from "@/config/db.conf";
import { Room } from "@/models/room";
import { findRoomDetails } from "@/services/room.service";
import { requireRoomId } from "@/utils/validate";
import { Request, Response } from "express";

export async function getRooms(req: Request, res: Response) {
    const rooms = await AppDataSrc.getRepository(Room).find({ order: { id: "DESC" } });
    res.status(200).json({ status: "success", msg: "Rooms data fetched successfully", data: rooms });
}

export async function getRoom(req: Request, res: Response) {
    const room = await findRoomDetails(requireRoomId(req.params.id));
    res.status(200).json({ status: "success", msg: "Room data fetched successfully", data: room });
}
