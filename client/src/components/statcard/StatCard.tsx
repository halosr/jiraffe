import { Card, CardHeader } from '@mui/material';
import { memo } from 'react';

interface StatCardProps {
    value: number | string;
    label: string;
}

function StatCard({ value, label }: StatCardProps) {
    return (
        <Card>
            <CardHeader title={value} subheader={label} sx={{ textAlign: 'center' }} />
        </Card>
    );
}

export default memo(StatCard);
