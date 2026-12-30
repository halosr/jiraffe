import { Server } from "socket.io";
import { SocketData } from "@/sockets/handler";
import { setPublisher } from "@/sockets/publish";
import handleJoinRoom from "@/sockets/room/join";
import handleVote from "@/sockets/room/vote";
import { verifyJwt } from "@/utils/token";

function registerSockets(io: Server) {
    setPublisher(io);

    io.use((socket, next) => {
        try {
            (socket.data as SocketData).user = verifyJwt(socket.handshake.auth?.token);
            next();
        } catch (error) {
            next(error as Error);
        }
    });

    io.on("connection", (socket) => {
        handleJoinRoom(socket);
        handleVote(socket);
    });
}

export default registerSockets;
