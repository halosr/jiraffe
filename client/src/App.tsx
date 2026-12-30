import { Box, CssBaseline, ThemeProvider } from '@mui/material';
import { Navigate, Route, Routes } from 'react-router-dom';

import Layout from '@/Layout';
import theme from '@/theme/theme';

import GuestRoute from '@/components/routes/GuestRoute';
import ProtectedRoute from '@/components/routes/ProtectedRoute';
import Dashboard from '@/pages/dashboard/Dashboard';
import CreateRoom from '@/pages/createroom/CreateRoom';
import Rooms from '@/pages/rooms/Rooms';
import Login from '@/pages/login/login';
import Register from '@/pages/register/Register';
import Board from '@/pages/board/Board';

function App() {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Layout>
                <Box>
                    <Routes>
                        <Route element={<GuestRoute />}>
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />
                        </Route>
                        <Route element={<ProtectedRoute />}>
                            <Route path="/dashboard" element={<Dashboard />} />
                            <Route path="/create" element={<CreateRoom />} />
                            <Route path="/rooms" element={<Rooms />} />
                            <Route path="/rooms/:id" element={<Board />} />
                        </Route>
                        <Route path="*" element={<Navigate to="/dashboard" replace />} />
                    </Routes>
                </Box>
            </Layout>
        </ThemeProvider>
    );
}

export default App;
