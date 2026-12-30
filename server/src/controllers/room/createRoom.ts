import AppDataSrc from "@/config/db.conf";
import { currentUser } from "@/middleware/verifyToken";
import { Room } from "@/models/room";
import { Story } from "@/models/story";
import { ApiError } from "@/utils/error";
import { requireText } from "@/utils/validate";
import { Request, Response } from "express";

/**
 * A room is named after its ticket, and its first story has that ticket number as id.
 * An existing story that is not in a room yet is linked; otherwise the story is created.
 */
export async function createRoom(req: Request, res: Response) {
    const name = requireText(req.body?.name, "Ticket number", 20);
    const createdBy = currentUser(res).email;

    const responseData = await AppDataSrc.transaction(async (manager) => {
        if (await manager.existsBy(Room, { name })) {
            throw new ApiError(409, "Room already exists", "A room for this ticket is already created");
        }

        const existingStory = await manager.findOneBy(Story, { id: name });
        if (existingStory && existingStory.roomId !== null) {
            throw new ApiError(409, "Story already belongs to a room", "This ticket is already estimated in another room");
        }

        const newStory = existingStory ?? {
            id: name,
            title: requireText(req.body?.title, "Title", 255),
            description: requireText(req.body?.description, "Description"),
            status: "TODO",
            createdBy,
        };
        const status = existingStory && existingStory.status !== "TODO" ? existingStory.status : "TODO";
        const room = await manager.save(Room, manager.create(Room, { name, status, createdBy }));
        const story = await manager.save(Story, manager.create(Story, { ...newStory, roomId: room.id }));
        return { ...room, stories: [story] };
    });

    res.status(201).json({ status: "success", msg: "Room created successfully", data: responseData });
}
