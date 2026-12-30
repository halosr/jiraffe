import { login } from '@/api/login.api';
import { getRooms } from '@/api/room.api';
import { getStories } from '@/api/story.api';
import { getSession, saveSession } from '@/utils/session.utils';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, type AxiosResponse } from 'axios';
import { beforeEach, expect, test, vi } from 'vitest';
import { makeToken, profile, renderApp } from './utils';

vi.mock('@/api/login.api');
vi.mock('@/api/room.api');
vi.mock('@/api/story.api');

beforeEach(() => {
    vi.mocked(getRooms).mockResolvedValue([]);
    vi.mocked(getStories).mockResolvedValue([]);
});

async function submitLogin() {
    await userEvent.type(await screen.findByLabelText('Email'), profile.email);
    await userEvent.type(screen.getByLabelText('Password'), 'password123{Enter}');
}

test('a logged out user is sent to login, then on to the page they asked for', async () => {
    const token = makeToken(3600);
    vi.mocked(login).mockResolvedValue({ uid: 'u1', name: 'Asha', email: profile.email, role: 'USER', token });
    const store = renderApp('/rooms?show=mine');
    await submitLogin();

    const tab = await screen.findByRole('tab', { name: 'My rooms' });
    expect(tab.getAttribute('aria-selected')).toBe('true');
    expect(login).toHaveBeenCalledWith(profile.email, 'password123');
    expect(getSession()).toEqual({ token, profile });
    expect(store.getState().login.password).toBe('');
});

test('a refused login shows the reason and stores nothing', async () => {
    const response = { status: 401, data: { msg: 'Invalid credentials' } } as AxiosResponse;
    vi.mocked(login).mockRejectedValue(new AxiosError('x', '401', undefined, undefined, response));
    renderApp('/login');
    await submitLogin();

    expect((await screen.findByRole('alert')).textContent).toBe('Invalid credentials');
    expect(getSession()).toBeNull();
});

test('a stored session skips login, and logout ends it', async () => {
    saveSession({ token: makeToken(3600), profile });
    renderApp('/login');
    await screen.findByRole('heading', { name: 'Welcome, Asha!' });

    await userEvent.click(screen.getByRole('button', { name: 'Logout' }));
    await screen.findByRole('heading', { name: 'Login' });
    expect(getSession()).toBeNull();
});

test('an expired session is discarded', async () => {
    saveSession({ token: makeToken(-1), profile });
    renderApp('/dashboard');
    await screen.findByRole('heading', { name: 'Login' });
    expect(localStorage.length).toBe(0);
});
