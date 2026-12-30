import type { Profile } from '@store/reducers/profile.reducer';

const SESSION_KEY = 'jiraffe.session';

interface StoredSession {
    token: string;
    profile: Profile;
}

function isExpired(token: string): boolean {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(payload));
    return typeof exp !== 'number' || exp * 1000 <= Date.now();
}

export function saveSession(session: StoredSession) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
    localStorage.removeItem(SESSION_KEY);
}

/** The stored session, or null if there is none or its token has expired. */
export function getSession(): StoredSession | null {
    try {
        const session: StoredSession | null = JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null');
        if (session && !isExpired(session.token)) {
            return session;
        }
    } catch {
        // unreadable session: treat it as logged out
    }
    clearSession();
    return null;
}
