'use server';
/**
 * @fileOverview Analyzes historical mortality data to predict potential disease outbreaks and recommend preventative measures.
 *
 * - analyzeMortalityTrends - A function that analyzes mortality trends and suggests preventative measures.
 * - AnalyzeMortalityTrendsInput - The input type for the analyzeMortalityTrends function.
 * - AnalyzeMortalityTrendsOutput - The return type for the analyzeMortalityTrends function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeMortalityTrendsInputSchema = z.object({
  flockId: z.string().describe('The ID of the flock to analyze.'),
  historicalData: z
    .string()
    .describe(
      'Historical mortality data for the flock, including dates and mortality counts.'
    ),
});
export type AnalyzeMortalityTrendsInput = z.infer<
  typeof AnalyzeMortalityTrendsInputSchema
>;

const AnalyzeMortalityTrendsOutputSchema = z.object({
  prediction: z
    .string()
    .describe('A prediction of potential disease outbreaks.'),
  recommendations: z
    .string()
    .describe('Preventative measures to protect the flock.'),
});
export type AnalyzeMortalityTrendsOutput = z.infer<
  typeof AnalyzeMortalityTrendsOutputSchema
>;

export async function analyzeMortalityTrends(
  input: AnalyzeMortalityTrendsInput
): Promise<AnalyzeMortalityTrendsOutput> {
  return analyzeMortalityTrendsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeMortalityTrendsPrompt',
  input: {schema: AnalyzeMortalityTrendsInputSchema},
  output: {schema: AnalyzeMortalityTrendsOutputSchema},
  prompt: `You are an expert in poultry health management. Analyze the following historical mortality data for a flock and predict potential disease outbreaks. Provide preventative measures to protect the flock.

Flock ID: {{{flockId}}}
Historical Data: {{{historicalData}}}

Based on this data, provide a prediction of potential disease outbreaks and recommendations for preventative measures.

Output the prediction of potential disease outbreaks in the "prediction" field.
Output the recommendations for preventative measures in the "recommendations" field.`,
});

const analyzeMortalityTrendsFlow = ai.defineFlow(
  {
    name: 'analyzeMortalityTrendsFlow',
    inputSchema: AnalyzeMortalityTrendsInputSchema,
    outputSchema: AnalyzeMortalityTrendsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
