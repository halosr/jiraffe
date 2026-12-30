import { getSession } from '@utils/session.utils';
import axios, { type AxiosRequestConfig } from 'axios';

export enum HttpMethod {
    GET = 'GET',
    POST = 'POST',
    PUT = 'PUT',
    PATCH = 'PATCH',
    DELETE = 'DELETE',
}

export const API_URL: string = import.meta.env.VITE_APP_API_URL;

export default function apiConfig(
    method: HttpMethod,
    path: string,
    authorization: boolean = false,
    body: unknown = undefined
): AxiosRequestConfig {
    return {
        method,
        url: `${API_URL}${path}`,
        headers: {
            'Content-Type': 'application/json',
            ...(authorization && { Authorization: `Bearer ${getSession()?.token ?? ''}` }),
        },
        data: body,
    };
}

/** Sends the request and unwraps the server's { status, msg, data } envelope. Rejects on failure. */
export async function send<T>(config: AxiosRequestConfig): Promise<T> {
    const response = await axios<{ data: T }>(config);
    return response.data.data;
}
