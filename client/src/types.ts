export type Status = 'TODO' | 'IN_PROGRESS' | 'DONE';

export interface Room {
    id: number;
    name: string;
    status: Status;
    createdBy: string;
    createdAt: string;
}

export interface Story {
    id: string;
    title: string;
    description: string;
    roomId: number | null;
    estimate: number | null;
    status: Status;
    createdBy: string;
}

export interface RoomDetails extends Room {
    stories: Story[];
}

export interface Participant {
    userId: string;
    name: string;
    online: boolean;
    hasVoted: boolean;
    vote: number | null;
}

/** The live voting round, as the server sends it to this user. */
export interface Session {
    roomId: number;
    activeStoryId: string | null;
    revealed: boolean;
    participants: Participant[];
    result: { average: number; suggested: number; votes: number } | null;
}
