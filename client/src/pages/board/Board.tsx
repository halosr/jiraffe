import CustomTable from '@/components/customtable/CustomTable';
import StatusChip from '@/components/statuschip/StatusChip';
import Title from '@/components/title/Title';
import useProfile from '@/hooks/useProfile';
import useRoomSocket from '@/hooks/useRoomSocket';
import { setPageProperties } from '@/store/actions/page.action';
import type { Story } from '@/types';
import { Alert, Box, Button, CircularProgress, Paper, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useParams } from 'react-router-dom';
import AddStoryDialog from './AddStoryDialog';
import Participants from './Participants';
import RoundResult from './RoundResult';
import VotingCards from './VotingCards';

function RoomBoard({ roomId }: { roomId: number }) {
    const { userId, email, role } = useProfile();
    const { room, session, isConnected, error, send } = useRoomSocket(roomId);
    const [isAddingStory, setIsAddingStory] = useState(false);

    if (!room || !session) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
                {error ? <Alert severity="error">{error}</Alert> : <CircularProgress aria-label="Joining the room" />}
            </Box>
        );
    }

    // The server enforces this too
    const isFacilitator = room.createdBy === email || role === 'ADMIN';
    const { activeStoryId, revealed, participants, result } = session;
    const activeStory = room.stories.find((story) => story.id === activeStoryId);
    const myVote = participants.find((participant) => participant.userId === userId)?.vote ?? null;
    const hasVotes = participants.some((participant) => participant.hasVoted);

    return (
        <Box
            sx={(theme) => ({
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1fr)',
                gap: theme.spacing(4),
                width: '100%',
                maxWidth: 1100,
                mx: 'auto',
                mb: theme.spacing(6),
            })}
        >
            <Box>
                <Title title={room.name} />
                <StatusChip status={room.status} />
            </Box>

            {error && <Alert severity="error">{error}</Alert>}
            {!isConnected && !error && <Alert severity="warning">Connection lost. Reconnecting…</Alert>}

            {activeStory ? (
                <>
                    <Paper component="section" aria-label="Current story" sx={{ padding: 2 }}>
                        <Typography variant="overline" color="text.secondary">
                            Now estimating · {activeStory.id}
                        </Typography>
                        <Typography variant="h5" component="h2" sx={{ overflowWrap: 'anywhere' }}>
                            {activeStory.title}
                        </Typography>
                        <Typography color="text.secondary" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                            {activeStory.description}
                        </Typography>
                    </Paper>

                    {revealed && result ? (
                        <RoundResult
                            result={result}
                            canSave={isFacilitator && isConnected}
                            onSave={(estimate) => send('estimate', { estimate })}
                        />
                    ) : (
                        <VotingCards
                            label="Your vote"
                            selected={myVote}
                            disabled={!isConnected}
                            onSelect={(vote) => send('vote', { storyId: activeStory.id, vote })}
                        />
                    )}
                </>
            ) : (
                <Alert severity="info">This room has no stories yet.</Alert>
            )}

            <Participants participants={participants} revealed={revealed} userId={userId} />

            {isFacilitator ? (
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                    <Button
                        variant="contained"
                        disabled={!isConnected || !hasVotes || revealed}
                        onClick={() => send('reveal')}
                    >
                        Reveal votes
                    </Button>
                    <Button variant="outlined" disabled={!isConnected || !hasVotes} onClick={() => send('reset')}>
                        Vote again
                    </Button>
                    <Button variant="outlined" onClick={() => setIsAddingStory(true)}>
                        Add story
                    </Button>
                </Box>
            ) : (
                <Typography color="text.secondary">
                    {room.createdBy} reveals the votes and saves the estimate.
                </Typography>
            )}

            <CustomTable<Story>
                label="Stories"
                columns={[
                    { header: 'Story', render: (story) => story.id },
                    { header: 'Title', render: (story) => story.title },
                    { header: 'Status', render: (story) => <StatusChip status={story.status} /> },
                    { header: 'Estimate', render: (story) => story.estimate ?? '–' },
                    ...(isFacilitator
                        ? [
                              {
                                  header: 'Action',
                                  render: (story: Story) => (
                                      <Button
                                          size="small"
                                          disabled={!isConnected || story.id === activeStoryId}
                                          aria-label={`Estimate ${story.id}`}
                                          onClick={() => send('select-story', { storyId: story.id })}
                                      >
                                          {story.id === activeStoryId ? 'Current' : 'Estimate'}
                                      </Button>
                                  ),
                              },
                          ]
                        : []),
                ]}
                data={room.stories}
                getKey={(story) => story.id}
                isSelected={(story) => story.id === activeStoryId}
                emptyMessage="No stories in this room yet."
            />

            {isAddingStory && <AddStoryDialog roomId={roomId} onClose={() => setIsAddingStory(false)} />}
        </Box>
    );
}

function Board() {
    const dispatch = useDispatch();
    const { id } = useParams();
    useEffect(() => {
        dispatch(setPageProperties('board', `/rooms/${id}`, true, null));
    }, [dispatch, id]);

    // The key gives every room a fresh board
    return <RoomBoard key={id} roomId={Number(id)} />;
}

export default Board;
