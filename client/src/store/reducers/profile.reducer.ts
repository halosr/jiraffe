import type { UnknownAction } from '@reduxjs/toolkit';
import * as actionTypes from '@store/actions/actionTypes';

export type Role = 'SUPER_USER' | 'ADMIN' | 'USER';

export interface Profile {
    name: string;
    email: string;
    userId: string;
    role: Role;
}

const INITIAL_STATE: Profile = {
    name: '',
    userId: '',
    email: '',
    role: 'USER',
};

/** A profile without a userId means nobody is logged in. */
export function profileReducer(state: Profile = INITIAL_STATE, action: UnknownAction): Profile {
    switch (action.type) {
        case actionTypes.GET_USER_INFO:
            return action.payload as Profile;
        case actionTypes.LOGOUT:
            return INITIAL_STATE;
        default:
            return state;
    }
}
