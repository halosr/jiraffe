import { AuthUser } from "@/utils/token";

export const DECK = [0, 1, 2, 3, 5, 8, 13, 21];

interface Participant {
    name: string;
    // one user can have the board open in several tabs
    socketIds: Set<string>;
}

export interface ParticipantView {
    userId: string;
    name: string;
    online: boolean;
    hasVoted: boolean;
    vote: number | null;
}

export interface SessionView {
    roomId: number;
    activeStoryId: string | null;
    revealed: boolean;
    participants: ParticipantView[];
    result: { average: number; suggested: number; votes: number } | null;
}

/** The live voting round of one room. It is held in memory and dropped when the last participant leaves. */
export class RoomSession {
    activeStoryId: string | null = null;
    revealed = false;
    private participants = new Map<string, Participant>();
    private votes = new Map<string, number>();

    constructor(readonly roomId: number) {}

    get userIds(): string[] {
        return [...this.participants.keys()];
    }

    get voteCount(): number {
        return this.votes.size;
    }

    get isEmpty(): boolean {
        return [...this.participants.values()].every((participant) => participant.socketIds.size === 0);
    }

    join(user: AuthUser, socketId: string) {
        const participant = this.participants.get(user.uid) ?? { name: user.name, socketIds: new Set<string>() };
        participant.socketIds.add(socketId);
        this.participants.set(user.uid, participant);
    }

    leave(userId: string, socketId: string) {
        const participant = this.participants.get(userId);
        participant?.socketIds.delete(socketId);
        // Someone who voted stays listed, so a page refresh does not lose the vote
        if (participant?.socketIds.size === 0 && !this.votes.has(userId)) {
            this.participants.delete(userId);
        }
    }

    vote(userId: string, value: number) {
        this.votes.set(userId, value);
    }

    startRound(storyId: string | null) {
        this.activeStoryId = storyId;
        this.revealed = false;
        this.votes.clear();
        for (const [userId, participant] of this.participants) {
            if (participant.socketIds.size === 0) {
                this.participants.delete(userId);
            }
        }
    }

    /** What one user may see: other people's votes stay hidden until the reveal. */
    viewFor(viewerId: string): SessionView {
        return {
            roomId: this.roomId,
            activeStoryId: this.activeStoryId,
            revealed: this.revealed,
            participants: [...this.participants].map(([userId, { name, socketIds }]) => ({
                userId,
                name,
                online: socketIds.size > 0,
                hasVoted: this.votes.has(userId),
                vote: this.revealed || userId === viewerId ? (this.votes.get(userId) ?? null) : null,
            })),
            result: this.revealed ? this.result() : null,
        };
    }

    private result() {
        const votes = [...this.votes.values()];
        const average = votes.reduce((sum, vote) => sum + vote, 0) / votes.length;
        // Closest card to the average. A tie goes to the higher card.
        const suggested = DECK.reduce((best, card) =>
            Math.abs(card - average) <= Math.abs(best - average) ? card : best
        );
        return { average: Math.round(average * 10) / 10, suggested, votes: votes.length };
    }
}

const sessions = new Map<number, RoomSession>();

export function getSession(roomId: number): RoomSession | undefined {
    return sessions.get(roomId);
}

export function openSession(roomId: number, activeStoryId: string | null): RoomSession {
    let session = sessions.get(roomId);
    if (!session) {
        session = new RoomSession(roomId);
        session.activeStoryId = activeStoryId;
        sessions.set(roomId, session);
    }
    return session;
}

export function closeSession(roomId: number) {
    sessions.delete(roomId);
}
