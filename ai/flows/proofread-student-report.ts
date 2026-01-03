'use server';
/**
 * @fileOverview AI flow for proofreading student reports, focusing on consistency in names, gender, British English, and punctuation.
 *
 * - proofreadStudentReport - Main function to proofread student reports.
 * - ProofreadStudentReportInput - Input type for the proofreadStudentReport function.
 * - ProofreadStudentReportOutput - Return type for the proofreadStudentReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProofreadStudentReportInputSchema = z.object({
  reportText: z
    .string()
    .describe('The text content extracted from the student report.'),
});
export type ProofreadStudentReportInput = z.infer<typeof ProofreadStudentReportInputSchema>;

const ProofreadStudentReportOutputSchema = z.object({
  correctedReport: z
    .string()
    .describe('The proofread student report with consistent names, gender, British English, and punctuation.'),
  suggestions: z.array(
    z.object({
      originalText: z.string().describe('The original text that needs correction.'),
      correctedText: z.string().describe('The corrected text.'),
      reason: z.string().describe('The reason for the correction.'),
      subject: z.string().describe('The subject of the report section.'),
      section: z.string().describe('The section within the subject where the correction applies.'),
    })
  ).describe('An array of suggestions for corrections.'),
  summary: z.string().describe('A summary of the suggestions made to the report.'),
});
export type ProofreadStudentReportOutput = z.infer<typeof ProofreadStudentReportOutputSchema>;

export async function proofreadStudentReport(input: ProofreadStudentReportInput): Promise<ProofreadStudentReportOutput> {
  return proofreadStudentReportFlow(input);
}

const proofreadStudentReportPrompt = ai.definePrompt({
  name: 'proofreadStudentReportPrompt',
  input: {schema: ProofreadStudentReportInputSchema},
  output: {schema: ProofreadStudentReportOutputSchema},
  prompt: `You are a professional proofreader specializing in student reports. Your task is to ensure consistency in names and gender, adherence to British English, and proper punctuation.

  Instructions:
  1.  Name Consistency: Ensure that the student's name is used consistently throughout the report, except within parentheses. Names inside parentheses should be ignored.
  2.  Gender Consistency: Ensure that the correct pronouns and gendered terms are used based on the student's identified gender.
  3.  British English: Correct any instances of American English to British English (e.g., "colour" instead of "color").
  4.  Punctuation: Ensure that punctuation is used correctly and consistently throughout the report.

  Report Text: {{{reportText}}}
  
  Please provide the corrected report, a list of specific suggestions, each with the original text, corrected text, reason for correction, subject and section the correction is going in, and a summary of the suggestions. Ensure that subject and section are related to the provided Report Text.
  Output in JSON format.
  `,
});

const proofreadStudentReportFlow = ai.defineFlow(
  {
    name: 'proofreadStudentReportFlow',
    inputSchema: ProofreadStudentReportInputSchema,
    outputSchema: ProofreadStudentReportOutputSchema,
  },
  async input => {
    const {output} = await proofreadStudentReportPrompt(input);
    return output!;
  }
);
