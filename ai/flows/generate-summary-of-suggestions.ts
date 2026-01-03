'use server';

/**
 * @fileOverview Generates a summary of proofreading suggestions for a student report.
 *
 * - generateSummaryOfSuggestions - A function that generates the summary of suggestions.
 * - GenerateSummaryOfSuggestionsInput - The input type for the generateSummaryOfSuggestions function.
 * - GenerateSummaryOfSuggestionsOutput - The return type for the generateSummaryOfSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSummaryOfSuggestionsInputSchema = z.array(
  z.object({
    original: z.string().describe('The original text from the report.'),
    correction: z.string().describe('The suggested correction for the text.'),
    reason: z.string().describe('The reason for the suggested correction.'),
    section: z.string().describe('The section in the report where the text is located.'),
    subject: z.string().describe('The subject to which the section belongs.'),
  })
).describe('An array of proofreading suggestions.');

export type GenerateSummaryOfSuggestionsInput = z.infer<typeof GenerateSummaryOfSuggestionsInputSchema>;

const GenerateSummaryOfSuggestionsOutputSchema = z.object({
  summary: z.string().describe('A summary of the proofreading suggestions.'),
});

export type GenerateSummaryOfSuggestionsOutput = z.infer<typeof GenerateSummaryOfSuggestionsOutputSchema>;

export async function generateSummaryOfSuggestions(
  input: GenerateSummaryOfSuggestionsInput
): Promise<GenerateSummaryOfSuggestionsOutput> {
  return generateSummaryOfSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSummaryOfSuggestionsPrompt',
  input: {schema: GenerateSummaryOfSuggestionsInputSchema},
  output: {schema: GenerateSummaryOfSuggestionsOutputSchema},
  prompt: `You are an AI assistant that summarizes proofreading suggestions for student reports. You will receive an array of suggestions, each containing the original text, the suggested correction, the reason for the correction, the subject and section to which it applies.

  Your goal is to generate a concise summary that highlights the key areas needing correction in the report. Focus on the most frequent types of errors and the sections where they occur most often.

  Suggestions:
  {{#each this}}
  - Subject: {{subject}}, Section: {{section}}, Original: "{{original}}", Correction: "{{correction}}", Reason: {{reason}}
  {{/each}}
  Summary:
  `,
});

const generateSummaryOfSuggestionsFlow = ai.defineFlow(
  {
    name: 'generateSummaryOfSuggestionsFlow',
    inputSchema: GenerateSummaryOfSuggestionsInputSchema,
    outputSchema: GenerateSummaryOfSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
