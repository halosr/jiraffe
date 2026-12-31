import {
    Paper,
    Skeleton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TablePagination,
    TableRow,
    Typography,
} from '@mui/material';
import { useState, type ReactNode } from 'react';

const ROWS_PER_PAGE_OPTIONS = [5, 10, 25];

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
    /** Rows on the first view. Page controls appear once there are more rows than this. */
    initialRowsPerPage?: 5 | 10 | 25;
}

function CustomTable<T>({
    label,
    columns,
    data,
    getKey,
    isLoading = false,
    emptyMessage = 'Nothing here yet.',
    isSelected,
    initialRowsPerPage = 10,
}: CustomTableProps<T>) {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState<number>(initialRowsPerPage);

    // The data can shrink while a later page is open
    const lastPage = Math.max(0, Math.ceil(data.length / rowsPerPage) - 1);
    const currentPage = Math.min(page, lastPage);
    const visibleRows = data.slice(currentPage * rowsPerPage, (currentPage + 1) * rowsPerPage);

    return (
        <Paper sx={{ width: '100%', overflow: 'hidden' }}>
            <TableContainer>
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
                        {visibleRows.map((item) => (
                            <TableRow key={getKey(item)} selected={isSelected?.(item)}>
                                {columns.map(({ header, render }) => (
                                    <TableCell key={header}>{render(item)}</TableCell>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            {data.length > initialRowsPerPage && (
                <TablePagination
                    component="div"
                    count={data.length}
                    page={currentPage}
                    onPageChange={(_, newPage) => setPage(newPage)}
                    rowsPerPage={rowsPerPage}
                    rowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
                    onRowsPerPageChange={(event) => {
                        setRowsPerPage(Number(event.target.value));
                        setPage(0);
                    }}
                />
            )}
        </Paper>
    );
}

export default CustomTable;
