import type { Session } from '@/types';
import { Box, Button, Paper, Typography } from '@mui/material';
import { useState } from 'react';
import VotingCards from './VotingCards';

interface RoundResultProps {
    result: NonNullable<Session['result']>;
    canSave: boolean;
    onSave: (estimate: number) => void;
}

/** Shown after the reveal. The owner can accept the suggested card or pick another one. */
function RoundResult({ result, canSave, onSave }: RoundResultProps) {
    const [estimate, setEstimate] = useState(result.suggested);

    return (
        <Paper component="section" aria-label="Result" sx={{ padding: 2, display: 'grid', gap: 2 }}>
            <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                <Typography>
                    Average: <strong>{result.average}</strong>
                </Typography>
                <Typography>
                    Suggested: <strong>{result.suggested}</strong>
                </Typography>
                <Typography>
                    Votes: <strong>{result.votes}</strong>
                </Typography>
            </Box>
            {canSave && (
                <>
                    <Typography color="text.secondary">Choose the final estimate:</Typography>
                    <VotingCards label="Final estimate" selected={estimate} disabled={false} onSelect={setEstimate} />
                    <Button
                        variant="contained"
                        color="secondary"
                        sx={{ justifySelf: 'start' }}
                        onClick={() => onSave(estimate)}
                    >
                        Save estimate of {estimate}
                    </Button>
                </>
            )}
        </Paper>
    );
}

export default RoundResult;
