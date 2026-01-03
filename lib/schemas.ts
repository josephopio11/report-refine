import { z } from 'zod';

export const CommentUploadSchema = z.object({
  studentName: z.string().min(2, { message: 'Student name must be at least 2 characters.' }),
  gender: z.enum(['male', 'female', 'other'], {
    required_error: 'Please select a gender.',
  }),
  subjectSpecificStrength: z.string().min(10, { message: 'Strength comment must be at least 10 characters.' }),
  subjectSpecificTarget: z.string().min(10, { message: 'Target comment must be at least 10 characters.' }),
});

export type CommentUploadValues = z.infer<typeof CommentUploadSchema>;
