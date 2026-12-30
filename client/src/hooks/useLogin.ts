import { loginUser, updateLoginFields } from '@store/actions/login.action';
import type { AppDispatch, RootState } from '@store/store';
import { handleError } from '@utils/error';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

const useLogin = () => {
    const dispatch = useDispatch<AppDispatch>();
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { email, password } = useSelector((state: RootState) => state.login);

    const handleChange = (field: string, value: string) => {
        setError('');
        dispatch(updateLoginFields(field, value));
    };

    // GuestRoute redirects as soon as the profile is in the store
    const handleLogin = async () => {
        if (!email || !password) {
            setError('Missing required fields!!');
            return;
        }
        setError('');
        setIsSubmitting(true);
        try {
            await dispatch(loginUser());
        } catch (error) {
            setError(handleError(error).msg);
        } finally {
            setIsSubmitting(false);
        }
    };
    return { email, password, error, isSubmitting, handleChange, handleLogin };
};

export default useLogin;
