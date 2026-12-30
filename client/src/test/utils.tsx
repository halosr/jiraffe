import App from '@/App';
import type { Profile } from '@/store/reducers/profile.reducer';
import createStore from '@/store/store';
import { getSession } from '@/utils/session.utils';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';

export const profile: Profile = { userId: 'u1', name: 'Asha', email: 'asha@example.com', role: 'USER' };

export function makeToken(expiresInSeconds: number) {
    const payload = { exp: Math.floor(Date.now() / 1000) + expiresInSeconds };
    return `header.${btoa(JSON.stringify(payload))}.signature`;
}

/** Starts the whole app at a path, the way main.tsx does. */
export function renderApp(path: string) {
    const store = createStore({ profile: getSession()?.profile });
    render(
        <MemoryRouter initialEntries={[path]}>
            <Provider store={store}>
                <App />
            </Provider>
        </MemoryRouter>
    );
    return store;
}
