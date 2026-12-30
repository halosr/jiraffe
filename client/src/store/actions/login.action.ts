import { login } from '@/api/login.api';
import * as actions from '@store/actions/actionTypes';
import type { AppDispatch, RootState } from '@store/store';
import { getUserInfo } from '@store/actions/profile.action';
import { normalizeProfileData } from '@utils/profile.utils';
import { saveSession } from '@utils/session.utils';

export function updateLoginFields(field: string, value: string) {
    return {
        type: actions.UPDATE_FORM_FIELD,
        payload: {
            field,
            value,
        },
    };
}

/** Logs in with the form values, keeps the session and rejects if the server refuses. */
export function loginUser() {
    return async function (dispatch: AppDispatch, getState: () => RootState) {
        const { email, password } = getState().login;
        const response = await login(email.trim(), password);
        const profile = normalizeProfileData(response);
        saveSession({ token: response.token, profile });
        dispatch(getUserInfo(profile));
    };
}
