import { isAxiosError } from 'axios';

interface standardError {
    code?: number;
    msg: string;
}

export function handleError(error: unknown): standardError {
    if (isAxiosError(error)) {
        return {
            code: error.response?.status,
            msg:
                error.response?.data?.msg ??
                (error.response ? 'Something Went Wrong!!' : 'Can not reach the server. Please try again.'),
        };
    }
    return { msg: 'Something Went Wrong!!' };
}
