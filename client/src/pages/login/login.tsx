import useLogin from '@/hooks/useLogin';
import { setPageProperties } from '@/store/actions/page.action';
import { Box, Button, Link, Paper, TextField, Typography } from '@mui/material';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Link as RouterLink, useLocation } from 'react-router-dom';

const Login = () => {
    // Holds the page to return to, so it has to survive switching between login and register
    const { state } = useLocation();
    const dispatch = useDispatch();
    const { email, password, error, isSubmitting, handleChange, handleLogin } = useLogin();

    useEffect(() => {
        dispatch(setPageProperties('login', '/login', false, null));
    }, [dispatch]);
    return (
        <Box
            sx={{
                minHeight: '75vh',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
            }}
        >
            <Paper
                component="form"
                noValidate
                onSubmit={(event) => {
                    event.preventDefault();
                    handleLogin();
                }}
                sx={(theme) => ({
                    width: '100%',
                    maxWidth: 400,
                    padding: theme.spacing(3),
                    backgroundColor: theme.palette.background.paper,
                })}
            >
                <Typography
                    variant="h2"
                    component="h1"
                    sx={(theme) => ({
                        fontSize: theme.spacing(5),
                        paddingBlock: theme.spacing(2),
                        color: theme.palette.text.primary,
                    })}
                >
                    Login
                </Typography>
                <TextField
                    fullWidth
                    id="email"
                    name="email"
                    label="Email"
                    variant="outlined"
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => handleChange(e.target.name, e.target.value)}
                    sx={(theme) => ({ fontSize: theme.spacing(5), marginBlock: theme.spacing(1) })}
                />
                <TextField
                    fullWidth
                    id="password"
                    name="password"
                    label="Password"
                    variant="outlined"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => handleChange(e.target.name, e.target.value)}
                    sx={(theme) => ({ fontSize: theme.spacing(5), marginBlock: theme.spacing(1) })}
                />
                <Box sx={(theme) => ({ minHeight: theme.spacing(3) })}>
                    {error && (
                        <Typography
                            role="alert"
                            variant="body1"
                            sx={(theme) => ({ fontSize: theme.spacing(2), color: theme.palette.error.main })}
                        >
                            {error}
                        </Typography>
                    )}
                </Box>
                <Button
                    type="submit"
                    fullWidth
                    disabled={isSubmitting}
                    variant="contained"
                    sx={(theme) => ({ fontSize: theme.spacing(2), marginBlock: theme.spacing(1) })}
                >
                    Login
                </Button>
                <Typography variant="body2" color="text.secondary">
                    New here?{' '}
                    <Link component={RouterLink} to="/register" state={state}>
                        Create an account
                    </Link>
                </Typography>
            </Paper>
        </Box>
    );
};

export default Login;
