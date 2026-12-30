import { canFacilitate, findRoomDetails } from "@/services/room.service";
import { onEvent, SocketData } from "@/sockets/handler";
import { publishSession, roomChannel, userChannel } from "@/sockets/publish";
import { closeSession, getSession, openSession } from "@/sockets/session";
import { requireRoomId } from "@/utils/validate";
import { Socket } from "socket.io";

function leaveRoom(socket: Socket) {
    const data = socket.data as SocketData;
    const session = data.roomId === undefined ? undefined : getSession(data.roomId);
    if (!session) {
        return;
    }
    socket.leave(roomChannel(session.roomId));
    socket.leave(userChannel(session.roomId, data.user.uid));
    data.roomId = undefined;

    session.leave(data.user.uid, socket.id);
    if (session.isEmpty) {
        closeSession(session.roomId);
    } else {
        publishSession(session);
    }
}

function handleJoinRoom(socket: Socket) {
    const data = socket.data as SocketData;

    onEvent(socket, "join", async ({ roomId }) => {
        const room = await findRoomDetails(requireRoomId(roomId));
        // The socket may have closed while the room was loading
        if (!socket.connected) {
            return;
        }
        if (data.roomId !== room.id) {
            leaveRoom(socket);
        }

        const nextStory = room.stories.find((story) => story.status !== "DONE") ?? room.stories[0];
        const session = openSession(room.id, nextStory?.id ?? null);
        session.join(data.user, socket.id);
        data.roomId = room.id;
        data.isFacilitator = canFacilitate(data.user, room);
        socket.join([roomChannel(room.id), userChannel(room.id, data.user.uid)]);

        socket.emit("room", room);
        publishSession(session);
    });

    socket.on("disconnect", () => leaveRoom(socket));
}

export default handleJoinRoom;
