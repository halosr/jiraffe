import AppDataSrc from "@/config/db.conf";
import { Story } from "@/models/story";
import { syncRoomStatus } from "@/services/room.service";
import { facilitatedSession, joinedSession, onEvent, SocketData } from "@/sockets/handler";
import { publishRoom, publishSession } from "@/sockets/publish";
import { DECK } from "@/sockets/session";
import { ApiError } from "@/utils/error";
import { Socket } from "socket.io";

function requireCard(value: unknown): number {
    if (typeof value !== "number" || !DECK.includes(value)) {
        throw new ApiError(400, "Pick a card from the deck", "The value is not one of the estimation cards");
    }
    return value;
}

function handleVote(socket: Socket) {
    onEvent(socket, "vote", async ({ storyId, vote }) => {
        const session = joinedSession(socket);
        const card = requireCard(vote);
        // The story can change while a vote is on its way
        if (!session.activeStoryId || session.activeStoryId !== storyId) {
            throw new ApiError(409, "This story is not being estimated", "The active story has changed");
        }
        if (session.revealed) {
            throw new ApiError(409, "Votes are already revealed", "Voting is closed for this round");
        }

        const isFirstVote = session.voteCount === 0;
        session.vote((socket.data as SocketData).user.uid, card);
        publishSession(session);

        if (isFirstVote) {
            const { affected } = await AppDataSrc.getRepository(Story).update(
                { id: storyId, status: "TODO" },
                { status: "IN_PROGRESS" }
            );
            if (affected) {
                await syncRoomStatus(session.roomId);
                await publishRoom(session.roomId);
            }
        }
    });

    onEvent(socket, "reveal", () => {
        const session = facilitatedSession(socket);
        if (session.voteCount === 0) {
            throw new ApiError(409, "Nobody has voted yet", "There are no votes to reveal");
        }
        session.revealed = true;
        publishSession(session);
    });

    onEvent(socket, "reset", () => {
        const session = facilitatedSession(socket);
        session.startRound(session.activeStoryId);
        publishSession(session);
    });

    onEvent(socket, "select-story", async ({ storyId }) => {
        const session = facilitatedSession(socket);
        const inRoom =
            typeof storyId === "string" &&
            (await AppDataSrc.getRepository(Story).existsBy({ id: storyId, roomId: session.roomId }));
        if (!inRoom) {
            throw new ApiError(404, "Story not found", "The story does not belong to this room");
        }
        if (session.activeStoryId !== storyId) {
            session.startRound(storyId);
            publishSession(session);
        }
    });

    onEvent(socket, "estimate", async ({ estimate }) => {
        const session = facilitatedSession(socket);
        const card = requireCard(estimate);
        if (!session.revealed || !session.activeStoryId) {
            throw new ApiError(409, "Reveal the votes first", "An estimate can only be saved after the reveal");
        }
        await AppDataSrc.getRepository(Story).update(
            { id: session.activeStoryId },
            { estimate: card, status: "DONE" }
        );
        await syncRoomStatus(session.roomId);
        await publishRoom(session.roomId);
    });
}

export default handleVote;
