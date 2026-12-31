import type { Status } from '@/types';
import { Box, Tooltip, Typography } from '@mui/material';

// "To do" is grey because nothing has happened yet. The other two match the status chips.
const SEGMENTS: { status: Status; label: string; color: string; ink: string }[] = [
    { status: 'DONE', label: 'Done', color: 'secondary.main', ink: '#0B0F19' },
    { status: 'IN_PROGRESS', label: 'In progress', color: 'primary.main', ink: '#FFFFFF' },
    { status: 'TODO', label: 'To do', color: '#6B7280', ink: '#FFFFFF' },
];

interface StatusBarsProps {
    rows: { label: string; counts: Record<Status, number> }[];
}

/** One bar per row, split by status. */
function StatusBars({ rows }: StatusBarsProps) {
    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, flexGrow: 1 }}>
            {rows.map(({ label, counts }) => {
                const total = SEGMENTS.reduce((sum, { status }) => sum + counts[status], 0);
                return (
                    <Box key={label}>
                        <Typography variant="body2" sx={{ marginBottom: 0.5 }}>
                            {label}
                        </Typography>
                        {total === 0 ? (
                            <Typography variant="body2" color="text.secondary">
                                None yet
                            </Typography>
                        ) : (
                            <Box
                                component="ul"
                                aria-label={label}
                                sx={{ display: 'flex', gap: '2px', margin: 0, padding: 0, listStyle: 'none' }}
                            >
                                {SEGMENTS.filter(({ status }) => counts[status] > 0).map((segment) => {
                                    const count = counts[segment.status];
                                    const share = Math.round((count / total) * 100);
                                    const description = `${segment.label}: ${count} of ${total} (${share}%)`;
                                    return (
                                        <Tooltip key={segment.status} title={description} placement="top">
                                            <Box
                                                component="li"
                                                tabIndex={0}
                                                aria-label={description}
                                                sx={{
                                                    flex: `${count} 1 0`,
                                                    minWidth: 6,
                                                    height: 28,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    paddingLeft: share >= 10 ? 1 : 0,
                                                    borderRadius: '4px',
                                                    backgroundColor: segment.color,
                                                    color: segment.ink,
                                                    '&:hover, &:focus-visible': { filter: 'brightness(1.15)' },
                                                }}
                                            >
                                                {/* A narrow segment has no room for its number. The tooltip has it. */}
                                                {share >= 10 && (
                                                    <Typography variant="body2" component="span" fontWeight={600}>
                                                        {count}
                                                    </Typography>
                                                )}
                                            </Box>
                                        </Tooltip>
                                    );
                                })}
                            </Box>
                        )}
                    </Box>
                );
            })}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, marginTop: 'auto' }}>
                {SEGMENTS.map(({ status, label, color }) => (
                    <Box key={status} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box sx={{ width: 12, height: 12, borderRadius: '3px', backgroundColor: color }} />
                        <Typography variant="caption" color="text.secondary">
                            {label}
                        </Typography>
                    </Box>
                ))}
            </Box>
        </Box>
    );
}

export default StatusBars;
