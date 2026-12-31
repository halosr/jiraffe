import type { ChartPoint } from '@/utils/chart.utils';
import { Box, Tooltip, Typography } from '@mui/material';

interface ColumnChartProps {
    data: ChartPoint[];
    emptyMessage: string;
}

/** One series of columns. Every value is printed on its column, so there is no y axis. */
function ColumnChart({ data, emptyMessage }: ColumnChartProps) {
    const max = Math.max(...data.map((point) => point.value));

    if (max <= 0) {
        return (
            <Typography color="text.secondary" align="center" sx={{ margin: 'auto' }}>
                {emptyMessage}
            </Typography>
        );
    }

    return (
        <Box component="ul" sx={{ display: 'flex', flexGrow: 1, margin: 0, padding: 0, listStyle: 'none' }}>
            {data.map(({ label, value, description }) => (
                <Tooltip key={label} title={description} placement="top">
                    <Box
                        component="li"
                        tabIndex={0}
                        aria-label={description}
                        sx={(theme) => ({
                            flex: '1 1 0',
                            minWidth: 0,
                            display: 'flex',
                            flexDirection: 'column',
                            borderRadius: 1,
                            '&:hover .column, &:focus-visible .column': { backgroundColor: theme.palette.primary.light },
                            '&:focus-visible': { outline: `2px solid ${theme.palette.primary.light}` },
                        })}
                    >
                        <Box
                            sx={(theme) => ({
                                flexGrow: 1,
                                minHeight: 120,
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'flex-end',
                                alignItems: 'center',
                                borderBottom: `1px solid ${theme.palette.divider}`,
                            })}
                        >
                            {value > 0 && (
                                <>
                                    <Typography variant="caption">{value}</Typography>
                                    <Box
                                        className="column"
                                        sx={(theme) => ({
                                            // Leaves room above the tallest column for its value
                                            height: `${(value / max) * 85}%`,
                                            width: '60%',
                                            maxWidth: 24,
                                            borderRadius: '4px 4px 0 0',
                                            backgroundColor: theme.palette.primary.main,
                                        })}
                                    />
                                </>
                            )}
                        </Box>
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            align="center"
                            sx={{ marginTop: 0.5, lineHeight: 1.3 }}
                        >
                            {label}
                        </Typography>
                    </Box>
                </Tooltip>
            ))}
        </Box>
    );
}

export default ColumnChart;
