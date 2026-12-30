import * as actionTypes from '@store/actions/actionTypes';
import type { Profile } from '@store/reducers/profile.reducer';
import type { AppDispatch } from '@store/store';
import { clearSession } from '@utils/session.utils';

export function getUserInfo(payload: Profile) {
    return {
        type: actionTypes.GET_USER_INFO,
        payload,
    };
}

export function logoutUser() {
    return function (dispatch: AppDispatch) {
        clearSession();
        dispatch({ type: actionTypes.LOGOUT });
    };
}
