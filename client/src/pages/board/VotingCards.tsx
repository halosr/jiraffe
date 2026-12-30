import { ButtonBase, Paper, Typography } from '@mui/material';

// Keep in step with DECK in server/src/sockets/session.ts
const ESTIMATIONS = [0, 1, 2, 3, 5, 8, 13, 21];

interface VotingCardsProps {
    label: string;
    selected: number | null;
    disabled: boolean;
    onSelect: (estimation: number) => void;
}

function VotingCards({ label, selected, disabled, onSelect }: VotingCardsProps) {
    return (
        <Paper
            elevation={0}
            role="group"
            aria-label={label}
            sx={(theme) => ({
                display: 'flex',
                flexWrap: 'wrap',
                gap: theme.spacing(2),
                justifyContent: 'space-around',
                width: '100%',
                backgroundColor: theme.palette.background.default,
                padding: 2,
            })}
        >
            {ESTIMATIONS.map((estimation) => {
                const isSelected = estimation === selected;
                return (
                    <ButtonBase
                        key={estimation}
                        disabled={disabled}
                        aria-pressed={isSelected}
                        onClick={() => onSelect(estimation)}
                        sx={(theme) => ({
                            width: { xs: theme.spacing(7), md: theme.spacing(10) },
                            height: { xs: theme.spacing(11), md: theme.spacing(15) },
                            border: `${theme.spacing(1)} solid ${isSelected ? theme.palette.primary.main : theme.palette.divider}`,
                            transition: 'transform 0.15s, border-color 0.15s',
                            transform: isSelected ? 'translateY(-8px)' : 'none',
                            opacity: disabled && !isSelected ? 0.5 : 1,
                            '&:hover, &.Mui-focusVisible': { borderColor: theme.palette.primary.light },
                        })}
                    >
                        <Typography variant="h6" component="span">
                            {estimation}
                        </Typography>
                    </ButtonBase>
                );
            })}
        </Paper>
    );
}

export default VotingCards;
