import { getRooms } from '@/api/room.api';
import { getStories } from '@/api/story.api';
import useFetch from '@/hooks/useFetch';
import useProfile from '@/hooks/useProfile';
import type { Room, Story } from '@/types';
import CustomTable from '@components/customtable/CustomTable';
import Sidebar from '@components/sidebars/Sidebar';
import StatCard from '@components/statcard/StatCard';
import StatusChip from '@components/statuschip/StatusChip';
import Title from '@components/title/Title';
import { Alert, Box, Container, Link, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

const ROWS = 5;

const loadDashboard = async () => {
    const [rooms, stories] = await Promise.all([getRooms(), getStories()]);
    return { rooms, stories };
};

const Dashboard = () => {
    const { name } = useProfile();
    const { data, error, isLoading } = useFetch(loadDashboard);
    const rooms = data?.rooms ?? [];
    const stories = data?.stories ?? [];

    const activeRooms = rooms.filter((room) => room.status !== 'DONE');
    const estimated = stories.filter((story) => story.estimate !== null);
    const waiting = stories.filter((story) => story.estimate === null && story.roomId !== null);
    const points = estimated.reduce((sum, story) => sum + (story.estimate ?? 0), 0);
    const show = (value: number) => (data ? value : '–');

    return (
        <Container maxWidth="xl" disableGutters>
            <Title title={`Welcome, ${name}!`} />
            {error && (
                <Alert severity="error" sx={{ marginBottom: 2 }}>
                    {error}
                </Alert>
            )}
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' },
                    gap: 2,
                    marginBottom: 3,
                }}
            >
                <StatCard value={show(activeRooms.length)} label="active rooms" />
                <StatCard value={show(waiting.length)} label="stories to estimate" />
                <StatCard value={show(estimated.length)} label="stories estimated" />
                <StatCard value={show(points)} label="points" />
            </Box>
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 3fr) minmax(0, 1fr)' },
                    gap: 2,
                    alignItems: 'start',
                }}
            >
                {!error && (
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2 }}>
                        <Typography variant="h6" component="h2">
                            Active rooms
                        </Typography>
                        <CustomTable<Room>
                            label="Active rooms"
                            columns={[
                                {
                                    header: 'Room',
                                    render: (room) => (
                                        <Link component={RouterLink} to={`/rooms/${room.id}`}>
                                            {room.name}
                                        </Link>
                                    ),
                                },
                                { header: 'Status', render: (room) => <StatusChip status={room.status} /> },
                                { header: 'Owner', render: (room) => room.createdBy },
                            ]}
                            data={activeRooms.slice(0, ROWS)}
                            getKey={(room) => room.id}
                            isLoading={isLoading}
                            emptyMessage="No active rooms. Create one to start estimating."
                        />
                        <Typography variant="h6" component="h2">
                            Stories to estimate
                        </Typography>
                        <CustomTable<Story>
                            label="Stories to estimate"
                            columns={[
                                {
                                    header: 'Story',
                                    render: (story) => (
                                        <Link component={RouterLink} to={`/rooms/${story.roomId}`}>
                                            {story.id}
                                        </Link>
                                    ),
                                },
                                { header: 'Title', render: (story) => story.title },
                                { header: 'Status', render: (story) => <StatusChip status={story.status} /> },
                            ]}
                            data={waiting.slice(0, ROWS)}
                            getKey={(story) => story.id}
                            isLoading={isLoading}
                            emptyMessage="Every story has an estimate."
                        />
                    </Box>
                )}
                <Sidebar />
            </Box>
        </Container>
    );
};

export default Dashboard;
