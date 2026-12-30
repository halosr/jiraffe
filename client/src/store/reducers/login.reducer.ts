import type { UnknownAction } from '@reduxjs/toolkit';
import * as actions from '@/store/actions/actionTypes';

interface loginFormState {
    email: string;
    password: string;
}
const INITIAL_STATE: loginFormState = {
    email: '',
    password: '',
};

const loginReducer = (state: loginFormState = INITIAL_STATE, action: UnknownAction) => {
    switch (action.type) {
        case actions.UPDATE_FORM_FIELD: {
            const { field, value } = action.payload as { field: string; value: string };
            return {
                ...state,
                [field]: value,
            };
        }
        // Do not keep the password around once it has been used
        case actions.GET_USER_INFO:
        case actions.LOGOUT:
            return INITIAL_STATE;
        default: {
            return state;
        }
    }
};

export default loginReducer;
