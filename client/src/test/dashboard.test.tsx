import { getRooms } from '@/api/room.api';
import { getStories } from '@/api/story.api';
import type { Room, Story } from '@/types';
import { getWeeklyPoints } from '@/utils/chart.utils';
import { saveSession } from '@/utils/session.utils';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import { makeToken, profile, renderApp } from './utils';

vi.mock('@/api/room.api');
vi.mock('@/api/story.api');

const makeRoom = (id: number, changes: Partial<Room> = {}): Room => ({
    id,
    name: `ROOM-${id}`,
    status: 'TODO',
    createdBy: profile.email,
    createdAt: '2026-01-01T00:00:00Z',
    ...changes,
});
const makeStory = (id: number, changes: Partial<Story> = {}): Story => ({
    id: `S-${id}`,
    title: 'Story',
    description: '',
    roomId: id,
    estimate: null,
    status: 'TODO',
    createdBy: profile.email,
    updatedAt: new Date().toISOString(),
    ...changes,
});

const bodyRows = (table: string) => within(screen.getByRole('table', { name: table })).getAllByRole('row').slice(1);

beforeEach(() => saveSession({ token: makeToken(3600), profile }));

test('the dashboard charts summarise rooms and stories', async () => {
    vi.mocked(getRooms).mockResolvedValue([makeRoom(1), makeRoom(2, { status: 'DONE' })]);
    vi.mocked(getStories).mockResolvedValue([
        makeStory(1),
        makeStory(2, { status: 'DONE', estimate: 5 }),
        makeStory(3, { status: 'DONE', estimate: 5 }),
    ]);
    renderApp('/dashboard');

    expect(await screen.findByLabelText('Done: 1 of 2 (50%)')).toBeTruthy();
    expect(screen.getByLabelText('Done: 2 of 3 (67%)')).toBeTruthy();
    expect(screen.getByLabelText('2 stories estimated at 5 points')).toBeTruthy();
    expect(screen.getByLabelText(/^10 points in the week of/)).toBeTruthy();
});

test('charts without estimates say so', async () => {
    vi.mocked(getRooms).mockResolvedValue([makeRoom(1)]);
    vi.mocked(getStories).mockResolvedValue([makeStory(1)]);
    renderApp('/dashboard');
    expect(await screen.findByText(/No estimates yet/)).toBeTruthy();
    expect(screen.queryByText('Rows per page:')).toBeNull();
});

test('weeks start on Monday and older or unestimated stories are left out', () => {
    const now = new Date(2026, 0, 7, 12); // Wednesday
    const at = (day: number, hour: number, estimate: number | null) =>
        makeStory(day, { estimate, updatedAt: new Date(2026, 0, day, hour).toISOString() });
    const stories = [at(5, 0, 1), at(4, 23, 2), at(-2, 0, 3), at(-3, 23, 8), at(6, 9, null)];
    expect(getWeeklyPoints(stories, 2, now).map((week) => week.value)).toEqual([5, 1]);
});

test('tables are split into pages, and a new filter starts on the first page', async () => {
    const rooms = Array.from({ length: 23 }, (_, index) => makeRoom(index + 1, { status: index < 12 ? 'DONE' : 'TODO' }));
    vi.mocked(getRooms).mockResolvedValue(rooms);
    renderApp('/rooms');

    await screen.findByText('ROOM-1');
    expect(bodyRows('Rooms')).toHaveLength(10);
    const next = () => userEvent.click(screen.getByRole('button', { name: 'Go to next page' }));
    await next();
    await next();
    expect(bodyRows('Rooms')).toHaveLength(3);

    await userEvent.click(screen.getByRole('tab', { name: 'History' }));
    expect(screen.getByText('ROOM-1')).toBeTruthy();
    expect(screen.getByText('1–10 of 12')).toBeTruthy();
});
