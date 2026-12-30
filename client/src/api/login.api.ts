import apiConfig, { HttpMethod, send } from '@/api/config';
import type { Role } from '@store/reducers/profile.reducer';

export interface LoginResponse {
    uid: string;
    email: string;
    name: string;
    role: Role;
    token: string;
}

export function login(email: string, password: string) {
    return send<LoginResponse>(apiConfig(HttpMethod.POST, '/login', false, { email, password }));
}

export function register(name: string, email: string, password: string) {
    return send<unknown>(apiConfig(HttpMethod.POST, '/register', false, { name, email, password }));
}
