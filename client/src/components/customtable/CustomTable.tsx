import {
    Paper,
    Skeleton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';
import type { ReactNode } from 'react';

export interface Column<T> {
    header: string;
    render: (item: T) => ReactNode;
}

interface CustomTableProps<T> {
    label: string;
    columns: Column<T>[];
    data: T[];
    getKey: (item: T) => string | number;
    isLoading?: boolean;
    emptyMessage?: string;
    isSelected?: (item: T) => boolean;
}

function CustomTable<T>({
    label,
    columns,
    data,
    getKey,
    isLoading = false,
    emptyMessage = 'Nothing here yet.',
    isSelected,
}: CustomTableProps<T>) {
    return (
        <TableContainer component={Paper} sx={{ width: '100%' }}>
            <Table aria-label={label} aria-busy={isLoading}>
                <TableHead>
                    <TableRow>
                        {columns.map(({ header }) => (
                            <TableCell key={header}>{header}</TableCell>
                        ))}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {isLoading &&
                        [1, 2, 3].map((row) => (
                            <TableRow key={row}>
                                <TableCell colSpan={columns.length}>
                                    <Skeleton />
                                </TableCell>
                            </TableRow>
                        ))}
                    {!isLoading && data.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={columns.length}>
                                <Typography color="text.secondary" align="center" sx={{ paddingBlock: 2 }}>
                                    {emptyMessage}
                                </Typography>
                            </TableCell>
                        </TableRow>
                    )}
                    {data.map((item) => (
                        <TableRow key={getKey(item)} selected={isSelected?.(item)}>
                            {columns.map(({ header, render }) => (
                                <TableCell key={header}>{render(item)}</TableCell>
                            ))}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
}

export default CustomTable;
