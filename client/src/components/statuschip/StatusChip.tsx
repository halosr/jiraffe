import type { Status } from '@/types';
import { Chip } from '@mui/material';

const STATUSES = {
    TODO: { label: 'To do', color: 'default' },
    IN_PROGRESS: { label: 'In progress', color: 'primary' },
    DONE: { label: 'Done', color: 'secondary' },
} as const;

function StatusChip({ status }: { status: Status }) {
    const { label, color } = STATUSES[status] ?? { label: status, color: 'default' };
    return <Chip size="small" variant="outlined" label={label} color={color} />;
}

export default StatusChip;
