import { getRooms } from '@/api/room.api';
import CustomTable from '@/components/customtable/CustomTable';
import StatusChip from '@/components/statuschip/StatusChip';
import Title from '@/components/title/Title';
import useFetch from '@/hooks/useFetch';
import useProfile from '@/hooks/useProfile';
import type { Room } from '@/types';
import { Alert, Box, Button, Tab, Tabs } from '@mui/material';
import { Link, useSearchParams } from 'react-router-dom';

const FILTERS = ['all', 'mine', 'done'];

const Rooms = () => {
    const { email } = useProfile();
    const { data: rooms, error, isLoading } = useFetch(getRooms);
    const [searchParams, setSearchParams] = useSearchParams();
    const requested = searchParams.get('show') ?? 'all';
    const filter = FILTERS.includes(requested) ? requested : 'all';

    const visibleRooms = (rooms ?? []).filter(
        (room) =>
            filter === 'all' ||
            (filter === 'mine' && room.createdBy === email) ||
            (filter === 'done' && room.status === 'DONE')
    );

    return (
        <Box>
            <Title title="Rooms" />
            <Tabs
                value={filter}
                onChange={(_, value) => setSearchParams(value === 'all' ? {} : { show: value })}
                sx={{ marginBottom: 2 }}
            >
                <Tab value="all" label="All rooms" />
                <Tab value="mine" label="My rooms" />
                <Tab value="done" label="History" />
            </Tabs>
            {error ? (
                <Alert severity="error">{error}</Alert>
            ) : (
                <CustomTable<Room>
                    // A new filter starts on its first page
                    key={filter}
                    label="Rooms"
                    columns={[
                        { header: 'Room', render: (room) => room.name },
                        { header: 'Status', render: (room) => <StatusChip status={room.status} /> },
                        { header: 'Owner', render: (room) => room.createdBy },
                        { header: 'Created', render: (room) => new Date(room.createdAt).toLocaleDateString() },
                        {
                            header: 'Action',
                            render: (room) => (
                                <Button
                                    size="small"
                                    component={Link}
                                    to={`/rooms/${room.id}`}
                                    aria-label={`Join ${room.name}`}
                                >
                                    Join
                                </Button>
                            ),
                        },
                    ]}
                    data={visibleRooms}
                    getKey={(room) => room.id}
                    isLoading={isLoading}
                    emptyMessage="No rooms to show."
                />
            )}
        </Box>
    );
};

export default Rooms;
