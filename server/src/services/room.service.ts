import AppDataSrc from "@/config/db.conf";
import { Room } from "@/models/room";
import { Story } from "@/models/story";
import { ApiError } from "@/utils/error";
import { AuthUser } from "@/utils/token";
import { EntityManager } from "typeorm";

export type RoomDetails = Room & { stories: Story[] };

/** Loads a room together with its stories, oldest first. */
export async function findRoomDetails(roomId: number): Promise<RoomDetails> {
    const room = await AppDataSrc.getRepository(Room).findOneBy({ id: roomId });
    if (!room) {
        throw new ApiError(404, "Room not found", "The requested room does not exist");
    }
    const stories = await AppDataSrc.getRepository(Story).find({
        where: { roomId },
        order: { createdAt: "ASC", id: "ASC" },
    });
    return { ...room, stories };
}

/** The room creator runs the session. Admins can step in when the creator is away. */
export function canFacilitate(user: AuthUser, room: Room): boolean {
    return room.createdBy === user.email || user.role === "ADMIN";
}

/** Derives the room status from its stories. */
export async function syncRoomStatus(roomId: number, manager: EntityManager = AppDataSrc.manager): Promise<void> {
    const stories = await manager.findBy(Story, { roomId });
    let status = "IN_PROGRESS";
    if (stories.every((story) => story.status === "TODO")) {
        status = "TODO";
    } else if (stories.every((story) => story.status === "DONE")) {
        status = "DONE";
    }
    await manager.update(Room, { id: roomId }, { status });
}
