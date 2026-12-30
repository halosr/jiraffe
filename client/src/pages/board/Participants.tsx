import type { Participant } from '@/types';
import CheckIcon from '@mui/icons-material/Check';
import { Box, Paper, Typography } from '@mui/material';

interface ParticipantsProps {
    participants: Participant[];
    revealed: boolean;
    userId: string;
}

function describeVote({ hasVoted, vote }: Participant, revealed: boolean): string {
    if (!hasVoted) {
        return revealed ? 'did not vote' : 'is thinking';
    }
    return revealed ? `voted ${vote}` : 'has voted';
}

function Participants({ participants, revealed, userId }: ParticipantsProps) {
    const voted = participants.filter((participant) => participant.hasVoted).length;

    return (
        <Box component="section" aria-label="Participants">
            <Typography variant="h6" component="h2" sx={{ marginBottom: 1 }}>
                Participants · {voted} of {participants.length} voted
            </Typography>
            <Box component="ul" sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, margin: 0, padding: 0 }}>
                {participants.map((participant) => (
                    <Box
                        component="li"
                        key={participant.userId}
                        aria-label={`${participant.name} ${describeVote(participant, revealed)}`}
                        sx={{ listStyle: 'none', textAlign: 'center', width: 96, opacity: participant.online ? 1 : 0.5 }}
                    >
                        <Paper
                            sx={(theme) => ({
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: 56,
                                height: 80,
                                marginInline: 'auto',
                                marginBottom: 1,
                                borderColor: participant.hasVoted ? theme.palette.secondary.main : theme.palette.divider,
                            })}
                        >
                            {revealed ? (
                                <Typography variant="h6" component="span">
                                    {participant.vote ?? '–'}
                                </Typography>
                            ) : (
                                participant.hasVoted && <CheckIcon color="secondary" />
                            )}
                        </Paper>
                        <Typography variant="body2" noWrap title={participant.name}>
                            {participant.userId === userId ? 'You' : participant.name}
                        </Typography>
                        {!participant.online && (
                            <Typography variant="caption" color="text.secondary">
                                left
                            </Typography>
                        )}
                    </Box>
                ))}
            </Box>
        </Box>
    );
}

export default Participants;
