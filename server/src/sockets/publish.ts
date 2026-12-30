import { findRoomDetails } from "@/services/room.service";
import { getSession, RoomSession } from "@/sockets/session";
import { Server } from "socket.io";

let io: Server | undefined;

export function setPublisher(server: Server) {
    io = server;
}

export const roomChannel = (roomId: number) => `room:${roomId}`;
export const userChannel = (roomId: number, userId: string) => `room:${roomId}:user:${userId}`;

/** Sends the voting round to everyone in the room, each with their own view of it. */
export function publishSession(session: RoomSession) {
    for (const userId of session.userIds) {
        io?.to(userChannel(session.roomId, userId)).emit("session", session.viewFor(userId));
    }
}

/** Sends the stored room and its stories to everyone in the room. */
export async function publishRoom(roomId: number) {
    const session = getSession(roomId);
    if (!session) {
        return;
    }
    const room = await findRoomDetails(roomId);
    // A room can start without stories. Its first one becomes active.
    if (session.activeStoryId === null && room.stories.length > 0) {
        session.startRound(room.stories[0].id);
        publishSession(session);
    }
    io?.to(roomChannel(roomId)).emit("room", room);
}
