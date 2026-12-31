import { Paper, Typography } from '@mui/material';
import type { ReactNode } from 'react';

interface ChartCardProps {
    title: string;
    subtitle: string;
    children: ReactNode;
}

function ChartCard({ title, subtitle, children }: ChartCardProps) {
    return (
        <Paper
            component="section"
            aria-label={title}
            sx={{ padding: 2, display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 260 }}
        >
            <Typography variant="h6" component="h2">
                {title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ marginBottom: 2 }}>
                {subtitle}
            </Typography>
            {children}
        </Paper>
    );
}

export default ChartCard;
