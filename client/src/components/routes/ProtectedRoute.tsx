import useProfile from '@hooks/useProfile';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

/** Sends logged out users to the login page, and remembers where they were going. */
const ProtectedRoute = () => {
    const { isLoggedIn } = useProfile();
    const location = useLocation();
    return isLoggedIn ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />;
};

export default ProtectedRoute;
