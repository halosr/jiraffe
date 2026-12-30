import AppDataSrc from "@/config/db.conf";
import { currentUser } from "@/middleware/verifyToken";
import { Room } from "@/models/room";
import { Story } from "@/models/story";
import { canFacilitate, syncRoomStatus } from "@/services/room.service";
import { publishRoom } from "@/sockets/publish";
import { ApiError } from "@/utils/error";
import { requireRoomId, requireText } from "@/utils/validate";
import { Request, Response } from "express";

export async function createStory(req: Request, res: Response) {
    const id = requireText(req.body?.id, "Ticket number", 20);
    const title = requireText(req.body?.title, "Title", 255);
    const description = requireText(req.body?.description, "Description");
    const roomId = req.body.roomId == null ? null : requireRoomId(req.body.roomId);
    const user = currentUser(res);

    const responseData = await AppDataSrc.transaction(async (manager) => {
        if (roomId !== null) {
            const room = await manager.findOneBy(Room, { id: roomId });
            if (!room) {
                throw new ApiError(404, "Room not found", "The requested room does not exist");
            }
            if (!canFacilitate(user, room)) {
                throw new ApiError(403, "Only the room owner can add stories", "You do not manage this room");
            }
        }
        if (await manager.existsBy(Story, { id })) {
            throw new ApiError(409, "Story already exists", "A story with this ticket number is already created");
        }

        const story = await manager.save(
            Story,
            manager.create(Story, { id, title, description, roomId, status: "TODO", createdBy: user.email })
        );
        if (roomId !== null) {
            await syncRoomStatus(roomId, manager);
        }
        return story;
    });

    if (roomId !== null) {
        await publishRoom(roomId);
    }
    res.status(201).json({ status: "success", msg: "User story created successfully", data: responseData });
}
