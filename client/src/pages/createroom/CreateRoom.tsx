import { createRoom } from '@/api/room.api';
import StoryFields, { type StoryFormValues } from '@/components/storyform/StoryFields';
import Title from '@/components/title/Title';
import { handleError } from '@/utils/error';
import { Alert, Box, Button, Paper } from '@mui/material';
import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';

const CreateRoom = () => {
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<StoryFormValues>();

    const submitRoomData: SubmitHandler<StoryFormValues> = async ({ ticketNumber, title, description }) => {
        setError('');
        try {
            const room = await createRoom({ name: ticketNumber, title, description });
            navigate(`/rooms/${room.id}`);
        } catch (error) {
            setError(handleError(error).msg);
        }
    };

    return (
        <Box>
            <Title title="Create a Room" />

            <Paper
                sx={(theme) => ({
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                    padding: theme.spacing(2),
                    gap: theme.spacing(2),
                })}
                component="form"
                noValidate
                onSubmit={handleSubmit(submitRoomData)}
            >
                <StoryFields register={register} errors={errors} />
                {error && (
                    <Alert severity="error" sx={{ gridColumn: '1 / -1' }}>
                        {error}
                    </Alert>
                )}
                <Button type="submit" variant="contained" disabled={isSubmitting}>
                    Create Room
                </Button>
            </Paper>
        </Box>
    );
};

export default CreateRoom;
