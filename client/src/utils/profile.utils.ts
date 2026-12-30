import type { LoginResponse } from '@/api/login.api';
import type { Profile } from '@store/reducers/profile.reducer';

export function normalizeProfileData(profileData: LoginResponse): Profile {
    return {
        userId: profileData.uid,
        email: profileData.email,
        name: profileData.name,
        role: profileData.role,
    };
}
