'use server';
/**
 * @fileOverview AI-powered proofreading flow for student comments.
 *
 * - proofreadStudentComments - A function that proofreads student comments for consistency,
 *   grammar, punctuation, and adherence to British English.
 * - ProofreadStudentCommentsInput - The input type for the proofreadStudentComments function.
 * - ProofreadStudentCommentsOutput - The return type for the proofreadStudentComments function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProofreadStudentCommentsInputSchema = z.object({
  studentName: z.string().describe('The name of the student.'),
  gender: z.enum(['male', 'female', 'other']).describe('The gender of the student.'),
  subjectSpecificStrength: z.string().describe('The subject specific strengths comment.'),
  subjectSpecificTarget: z.string().describe('The subject specific targets comment.'),
});

export type ProofreadStudentCommentsInput = z.infer<typeof ProofreadStudentCommentsInputSchema>;

const ProofreadStudentCommentsOutputSchema = z.object({
  correctedSubjectSpecificStrength: z.string().describe('The corrected subject specific strengths comment.'),
  correctedSubjectSpecificTarget: z.string().describe('The corrected subject specific targets comment.'),
});

export type ProofreadStudentCommentsOutput = z.infer<typeof ProofreadStudentCommentsOutputSchema>;

export async function proofreadStudentComments(input: ProofreadStudentCommentsInput): Promise<ProofreadStudentCommentsOutput> {
  return proofreadStudentCommentsFlow(input);
}

const proofreadStudentCommentsPrompt = ai.definePrompt({
  name: 'proofreadStudentCommentsPrompt',
  input: {schema: ProofreadStudentCommentsInputSchema},
  output: {schema: ProofreadStudentCommentsOutputSchema},
  prompt: `You are a professional proofreader specializing in student reports.

You will receive the student's name, gender, subject specific strengths comment, and subject specific targets comment. You will proofread the comments for consistency in names and gender, adherence to British English, and proper punctuation.

All the names in parenthesis should be ignored. Make sure the name used in the comments is consistent through out all the comments, also the gender should be consistent, punctuation should be consistent and it should be written in British English.

Student Name: {{{studentName}}}
Student Gender: {{{gender}}}

Subject Specific Strengths Comment: {{{subjectSpecificStrength}}}
Subject Specific Targets Comment: {{{subjectSpecificTarget}}}

Corrected Subject Specific Strengths Comment:
Corrected Subject Specific Targets Comment:`,
});

const proofreadStudentCommentsFlow = ai.defineFlow(
  {
    name: 'proofreadStudentCommentsFlow',
    inputSchema: ProofreadStudentCommentsInputSchema,
    outputSchema: ProofreadStudentCommentsOutputSchema,
  },
  async input => {
    const {output} = await proofreadStudentCommentsPrompt(input);
    return output!;
  }
);

