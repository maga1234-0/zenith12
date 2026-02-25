'use server';
/**
 * @fileOverview An AI agent that provides dynamic pricing suggestions and occupancy forecasts.
 *
 * - intelligentPricingOptimization - A function that handles the intelligent pricing and occupancy optimization process.
 * - IntelligentPricingOptimizationInput - The input type for the intelligentPricingOptimization function.
 * - IntelligentPricingOptimizationOutput - The return type for the intelligentPricingOptimization function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const IntelligentPricingOptimizationInputSchema = z.object({
  hotelId: z.string().describe('The ID of the hotel for context.'),
  currency: z.string().describe('The currency to use for pricing suggestions (e.g., EUR, USD).'),
  historicalDataSummary: z.string().describe('A summary of historical occupancy data, pricing, and past events for the hotel, including trends and patterns.'),
  localEventsSummary: z.string().describe('A summary of upcoming local events, festivals, conferences, or holidays and their potential impact on demand.'),
  marketDemandSummary: z.string().describe('A summary of current market demand trends, competitor pricing strategies, and economic indicators.'),
  currentOccupancyRate: z.number().min(0).max(100).describe('The current occupancy rate of the hotel as a percentage (e.g., 75 for 75%).'),
  targetDateRangeDescription: z.string().describe('A description of the date range for which to generate pricing suggestions and occupancy forecasts (e.g., "the next 30 days", "Q3 2024").'),
});
export type IntelligentPricingOptimizationInput = z.infer<typeof IntelligentPricingOptimizationInputSchema>;

const IntelligentPricingOptimizationOutputSchema = z.object({
  pricingSuggestions: z.array(z.object({
    date: z.string().describe('The date for the pricing suggestion in YYYY-MM-DD format (e.g., "2024-08-15").'),
    suggestedRate: z.number().describe('The suggested room rate for the date.'),
    currency: z.string().describe('The currency of the suggested rate (e.g., "EUR").'),
    reasoning: z.string().describe('The reasoning behind the suggested rate, considering historical data, events, and market demand.'),
  })).describe('An array of dynamic pricing suggestions for the specified date range.'),
  occupancyForecast: z.array(z.object({
    date: z.string().describe('The date for the occupancy forecast in YYYY-MM-DD format (e.g., "2024-08-15").'),
    forecastedOccupancyPercentage: z.number().min(0).max(100).describe('The forecasted occupancy rate for the date as a percentage (e.g., 85 for 85%).'),
    reasoning: z.string().describe('The reasoning behind the forecasted occupancy, considering historical data, events, and market demand.'),
  })).describe('An array of occupancy forecasts for the specified date range.'),
  overallRecommendations: z.string().describe('Overall strategic recommendations based on the analysis to maximize revenue and optimize room allocation.'),
});
export type IntelligentPricingOptimizationOutput = z.infer<typeof IntelligentPricingOptimizationOutputSchema>;

export async function intelligentPricingOptimization(input: IntelligentPricingOptimizationInput): Promise<IntelligentPricingOptimizationOutput> {
  return intelligentPricingOptimizationFlow(input);
}

const pricingOptimizationPrompt = ai.definePrompt({
  name: 'pricingOptimizationPrompt',
  input: { schema: IntelligentPricingOptimizationInputSchema },
  output: { schema: IntelligentPricingOptimizationOutputSchema },
  prompt: `You are an Intelligent Pricing & Occupancy Optimization AI for a hotel. Your goal is to analyze various data points to provide dynamic pricing suggestions and occupancy forecasts to maximize revenue and optimize room allocation for the hotel.

Analyze the following information:

Hotel ID: {{{hotelId}}}
Currency for suggestions: {{{currency}}}
Summary of historical hotel data (occupancy, rates, events): {{{historicalDataSummary}}}
Summary of upcoming local events and their potential impact: {{{localEventsSummary}}}
Summary of current market demand trends and competitor strategies: {{{marketDemandSummary}}}
Current occupancy rate: {{{currentOccupancyRate}}}%
Target date range for analysis: {{{targetDateRangeDescription}}}

Based on this analysis, provide:
1. Dynamic pricing suggestions for the target date range, including a suggested rate, currency, and detailed reasoning for each date.
2. Occupancy forecasts for the target date range, including a forecasted occupancy percentage and detailed reasoning for each date.
3. Overall strategic recommendations to maximize revenue and optimize room allocation.

Ensure that the output is strictly formatted according to the provided JSON schema. Pay close attention to date formats (YYYY-MM-DD) and percentage values for occupancy.`,
});

const intelligentPricingOptimizationFlow = ai.defineFlow(
  {
    name: 'intelligentPricingOptimizationFlow',
    inputSchema: IntelligentPricingOptimizationInputSchema,
    outputSchema: IntelligentPricingOptimizationOutputSchema,
  },
  async (input) => {
    const { output } = await pricingOptimizationPrompt(input);
    return output!;
  },
);
