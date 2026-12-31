import type { RoomDetails, Session } from '@/types';
import useRoomSocket from '@/hooks/useRoomSocket';
import { saveSession } from '@/utils/session.utils';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import { makeToken, profile, renderApp } from './utils';

vi.mock('@/hooks/useRoomSocket');

const send = vi.fn();
const story = { id: 'T-1', title: 'Login page', description: 'Build it', roomId: 7, estimate: null, createdBy: '', updatedAt: '' };
const room: RoomDetails = {
    id: 7,
    name: 'T-1',
    status: 'IN_PROGRESS',
    createdBy: profile.email,
    createdAt: '2026-01-01T00:00:00Z',
    stories: [{ ...story, status: 'IN_PROGRESS' }],
};
const session: Session = {
    roomId: 7,
    activeStoryId: 'T-1',
    revealed: false,
    participants: [
        { userId: 'u1', name: 'Asha', online: true, hasVoted: true, vote: 5 },
        { userId: 'u2', name: 'Ravi', online: true, hasVoted: true, vote: null },
    ],
    result: null,
};

function renderBoard(overrides: { room?: Partial<RoomDetails>; session?: Partial<Session> } = {}) {
    vi.mocked(useRoomSocket).mockReturnValue({
        room: { ...room, ...overrides.room },
        session: { ...session, ...overrides.session },
        isConnected: true,
        error: '',
        send,
    });
    renderApp('/rooms/7');
}

beforeEach(() => saveSession({ token: makeToken(3600), profile }));

test('votes are cast from the cards and stay hidden before the reveal', async () => {
    renderBoard();
    expect(screen.getByRole('button', { name: '5' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByLabelText('Ravi has voted')).toBeTruthy();

    await userEvent.click(screen.getByRole('button', { name: '8' }));
    expect(send).toHaveBeenCalledWith('vote', { storyId: 'T-1', vote: 8 });
    await userEvent.click(screen.getByRole('button', { name: 'Reveal votes' }));
    expect(send).toHaveBeenCalledWith('reveal');
});

test('after the reveal the owner can save an estimate', async () => {
    renderBoard({
        session: {
            revealed: true,
            participants: [session.participants[0], { ...session.participants[1], vote: 8 }],
            result: { average: 6.5, suggested: 8, votes: 2 },
        },
    });
    expect(screen.getByLabelText('Ravi voted 8')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: '5' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save estimate of 5' }));
    expect(send).toHaveBeenCalledWith('estimate', { estimate: 5 });
});

test('a participant who does not own the room can vote but not run it', () => {
    renderBoard({ room: { createdBy: 'someone@example.com' } });
    expect(screen.getByRole('button', { name: '8' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Reveal votes' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Add story' })).toBeNull();
});
