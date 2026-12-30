import type { RootState } from '@store/store';
import { useSelector } from 'react-redux';

const useProfile = () => {
    const profile = useSelector((state: RootState) => state.profile);
    return { ...profile, isLoggedIn: Boolean(profile.userId) };
};

export default useProfile;
