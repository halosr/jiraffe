import useProfile from '@hooks/useProfile';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

/** Login and register. Logged in users continue to the page they asked for, or the dashboard. */
const GuestRoute = () => {
    const { isLoggedIn } = useProfile();
    const { state } = useLocation();
    return isLoggedIn ? <Navigate to={state?.from ?? '/dashboard'} replace /> : <Outlet />;
};

export default GuestRoute;
