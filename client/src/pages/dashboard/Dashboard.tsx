import { getRooms } from '@/api/room.api';
import { getStories } from '@/api/story.api';
import useFetch from '@/hooks/useFetch';
import useProfile from '@/hooks/useProfile';
import { ESTIMATIONS, type Room, type Story } from '@/types';
import { countByStatus, getEstimateDistribution, getWeeklyPoints } from '@/utils/chart.utils';
import ChartCard from '@components/charts/ChartCard';
import ColumnChart from '@components/charts/ColumnChart';
import StatusBars from '@components/charts/StatusBars';
import CustomTable from '@components/customtable/CustomTable';
import Sidebar from '@components/sidebars/Sidebar';
import StatCard from '@components/statcard/StatCard';
import StatusChip from '@components/statuschip/StatusChip';
import Title from '@components/title/Title';
import { Alert, Box, Container, Link, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

const WEEKS = 8;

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
            {data && (
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' },
                        gap: 2,
                        marginBottom: 3,
                    }}
                >
                    <ChartCard title="Progress" subtitle="Rooms and stories by status">
                        <StatusBars
                            rows={[
                                { label: 'Rooms', counts: countByStatus(rooms) },
                                { label: 'Stories', counts: countByStatus(stories) },
                            ]}
                        />
                    </ChartCard>
                    <ChartCard title="Estimates" subtitle="Stories per card">
                        <ColumnChart
                            data={getEstimateDistribution(stories, ESTIMATIONS)}
                            emptyMessage="No estimates yet. They appear here once saved on a board."
                        />
                    </ChartCard>
                    <ChartCard title="Points per week" subtitle={`Last ${WEEKS} weeks, by when the estimate was saved`}>
                        <ColumnChart
                            data={getWeeklyPoints(stories, WEEKS)}
                            emptyMessage={`No points estimated in the last ${WEEKS} weeks.`}
                        />
                    </ChartCard>
                </Box>
            )}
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
                            data={activeRooms}
                            initialRowsPerPage={5}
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
                            data={waiting}
                            initialRowsPerPage={5}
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
