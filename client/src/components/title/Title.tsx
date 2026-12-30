import { Typography } from '@mui/material';

interface TitleProps {
    title: string;
}

function Title({ title }: TitleProps) {
    return (
        <Typography
            variant="h2"
            component="h1"
            sx={(theme) => ({
                color: theme.palette.text.primary,
                paddingBlock: theme.spacing(2),
                fontSize: { xs: '2.25rem', md: '3.75rem' },
                overflowWrap: 'anywhere',
            })}
        >
            {title}
        </Typography>
    );
}

export default Title;
