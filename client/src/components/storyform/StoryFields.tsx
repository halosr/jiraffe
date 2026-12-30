import { TextField } from '@mui/material';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';

export interface StoryFormValues {
    ticketNumber: string;
    title: string;
    description: string;
}

interface StoryFieldsProps {
    register: UseFormRegister<StoryFormValues>;
    errors: FieldErrors<StoryFormValues>;
}

const text = (label: string, maxLength?: number) => ({
    setValueAs: (value: string) => value.trim(),
    validate: (value: string) => value.trim() !== '' || `${label} is required`,
    ...(maxLength && { maxLength: { value: maxLength, message: `Use at most ${maxLength} characters` } }),
});

/** The ticket fields shared by the create room page and the add story dialog. */
function StoryFields({ register, errors }: StoryFieldsProps) {
    return (
        <>
            <TextField
                id="ticketNumber"
                label="Ticket Number"
                autoComplete="off"
                error={Boolean(errors.ticketNumber)}
                helperText={errors.ticketNumber?.message}
                {...register('ticketNumber', text('Ticket number', 20))}
            />
            <TextField
                id="title"
                label="Title"
                autoComplete="off"
                error={Boolean(errors.title)}
                helperText={errors.title?.message}
                {...register('title', text('Title', 255))}
            />
            <TextField
                id="description"
                label="Description"
                multiline
                minRows={4}
                autoComplete="off"
                sx={{ gridColumn: '1 / -1' }}
                error={Boolean(errors.description)}
                helperText={errors.description?.message}
                {...register('description', text('Description'))}
            />
        </>
    );
}

export default StoryFields;
