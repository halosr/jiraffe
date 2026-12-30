import { register as registerUser } from '@/api/login.api';
import { loginUser, updateLoginFields } from '@/store/actions/login.action';
import type { AppDispatch } from '@/store/store';
import { handleError } from '@/utils/error';
import { Alert, Box, Button, Link, Paper, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { Link as RouterLink, useLocation } from 'react-router-dom';

interface RegisterFields {
    name: string;
    email: string;
    password: string;
}

const Register = () => {
    // Holds the page to return to, so it has to survive switching between login and register
    const { state } = useLocation();
    const dispatch = useDispatch<AppDispatch>();
    const [error, setError] = useState('');
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<RegisterFields>();

    // Logs the new user straight in. GuestRoute then redirects.
    const submit: SubmitHandler<RegisterFields> = async ({ name, email, password }) => {
        setError('');
        try {
            await registerUser(name, email, password);
            dispatch(updateLoginFields('email', email));
            dispatch(updateLoginFields('password', password));
            await dispatch(loginUser());
        } catch (error) {
            setError(handleError(error).msg);
        }
    };

    return (
        <Box sx={{ minHeight: '75vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <Paper
                component="form"
                noValidate
                onSubmit={handleSubmit(submit)}
                sx={{ width: '100%', maxWidth: 400, padding: 3, display: 'grid', gap: 2 }}
            >
                <Typography variant="h2" component="h1" sx={(theme) => ({ fontSize: theme.spacing(5) })}>
                    Register
                </Typography>
                <TextField
                    id="name"
                    label="Name"
                    autoComplete="name"
                    error={Boolean(errors.name)}
                    helperText={errors.name?.message}
                    {...register('name', { validate: (value) => value.trim() !== '' || 'Enter your name' })}
                />
                <TextField
                    id="email"
                    label="Email"
                    type="email"
                    autoComplete="username"
                    error={Boolean(errors.email)}
                    helperText={errors.email?.message}
                    {...register('email', {
                        pattern: { value: /^\s*\S+@\S+\.\S+\s*$/, message: 'Enter a valid email address' },
                        required: 'Enter your email address',
                    })}
                />
                <TextField
                    id="password"
                    label="Password"
                    type="password"
                    autoComplete="new-password"
                    error={Boolean(errors.password)}
                    helperText={errors.password?.message ?? 'At least 8 characters'}
                    {...register('password', {
                        required: 'Enter a password',
                        minLength: { value: 8, message: 'Use at least 8 characters' },
                    })}
                />
                {error && <Alert severity="error">{error}</Alert>}
                <Button type="submit" variant="contained" disabled={isSubmitting}>
                    Create account
                </Button>
                <Typography variant="body2" color="text.secondary">
                    Already registered?{' '}
                    <Link component={RouterLink} to="/login" state={state}>
                        Login
                    </Link>
                </Typography>
            </Paper>
        </Box>
    );
};

export default Register;
