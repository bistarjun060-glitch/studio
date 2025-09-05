'use server';

import { analyzeMortalityTrends, AnalyzeMortalityTrendsInput, AnalyzeMortalityTrendsOutput } from '@/ai/flows/mortality-trend-analyzer';

type AnalysisResult = {
    success: true;
    data: AnalyzeMortalityTrendsOutput;
} | {
    success: false;
    error: string;
}

export async function getMortalityAnalysis(input: AnalyzeMortalityTrendsInput): Promise<AnalysisResult> {
  try {
    const result = await analyzeMortalityTrends(input);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred.';
    return { success: false, error: `Failed to analyze mortality trends: ${errorMessage}` };
  }
}
