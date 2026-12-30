import { ApiError } from "@/utils/error";
import { AuthUser } from "@/utils/token";
import { getSession, RoomSession } from "@/sockets/session";
import { Socket } from "socket.io";

export interface SocketData {
    user: AuthUser;
    roomId?: number;
    isFacilitator?: boolean;
}

export type Ack = { ok: true } | { ok: false; msg: string };

/** Registers an event whose outcome, including any error, is reported through the client's acknowledgement. */
export function onEvent(socket: Socket, event: string, handler: (payload: any) => void | Promise<void>) {
    socket.on(event, async (...args: unknown[]) => {
        const last = args[args.length - 1];
        const reply = typeof last === "function" ? (last as (ack: Ack) => void) : () => {};
        try {
            const payload = typeof args[0] === "object" && args[0] !== null ? args[0] : {};
            await handler(payload);
            reply({ ok: true });
        } catch (error) {
            if (!(error instanceof ApiError)) {
                console.error(error);
            }
            reply({ ok: false, msg: error instanceof ApiError ? error.message : "Something went wrong" });
        }
    });
}

export function joinedSession(socket: Socket): RoomSession {
    const { roomId } = socket.data as SocketData;
    const session = roomId === undefined ? undefined : getSession(roomId);
    if (!session) {
        throw new ApiError(400, "Join the room first", "The socket has not joined a room");
    }
    return session;
}

export function facilitatedSession(socket: Socket): RoomSession {
    const session = joinedSession(socket);
    if (!(socket.data as SocketData).isFacilitator) {
        throw new ApiError(403, "Only the room owner can do that", "You do not manage this room");
    }
    return session;
}
