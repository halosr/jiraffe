import { createStory } from '@/api/story.api';
import StoryFields, { type StoryFormValues } from '@/components/storyform/StoryFields';
import { handleError } from '@/utils/error';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';

interface AddStoryDialogProps {
    roomId: number;
    onClose: () => void;
}

/** The new story reaches the board through the room socket, for everyone at once. */
function AddStoryDialog({ roomId, onClose }: AddStoryDialogProps) {
    const [error, setError] = useState('');
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<StoryFormValues>();

    const submit: SubmitHandler<StoryFormValues> = async ({ ticketNumber, title, description }) => {
        setError('');
        try {
            await createStory({ id: ticketNumber, title, description, roomId });
            onClose();
        } catch (error) {
            setError(handleError(error).msg);
        }
    };

    return (
        <Dialog open onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="add-story-title">
            <form noValidate onSubmit={handleSubmit(submit)}>
                <DialogTitle id="add-story-title">Add a story</DialogTitle>
                <DialogContent sx={{ display: 'grid', gap: 2, paddingTop: '8px !important' }}>
                    <StoryFields register={register} errors={errors} />
                    {error && <Alert severity="error">{error}</Alert>}
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="contained" disabled={isSubmitting}>
                        Add story
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}

export default AddStoryDialog;
