'use server';
/**
 * @fileOverview A Genkit flow for generating personalized guest communication and upsell suggestions.
 *
 * - generatePersonalizedGuestCommunication - A function that handles the personalized communication process.
 * - PersonalizedGuestCommunicationInput - The input type for the generatePersonalizedGuestCommunication function.
 * - PersonalizedGuestCommunicationOutput - The return type for the generatePersonalizedGuestCommunication function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedGuestCommunicationInputSchema = z.object({
  guestName: z.string().describe("The guest's full name."),
  guestPreferences: z.string().describe("A summary of the guest's known preferences (e.g., 'prefers high floor, loves spa treatments, speaks French')."),
  guestPastStaysSummary: z.string().describe("A summary of the guest's past booking and service usage history (e.g., 'has stayed 3 times, often books premium room, used restaurant service twice')."),
  currentRoomType: z.string().describe("The name of the room type currently booked by the guest (e.g., 'Standard King Room')."),
  checkInDate: z.string().describe("The check-in date for the current booking in YYYY-MM-DD format."),
  checkOutDate: z.string().describe("The check-out date for the current booking in YYYY-MM-DD format."),
  availableUpsells: z.array(z.object({
    name: z.string().describe("The name of the upsell opportunity (e.g., 'Executive Suite Upgrade', 'Spa Package', 'Late Check-out')."),
    description: z.string().describe("A brief description of the upsell opportunity."),
    price: z.string().describe("The price or additional cost of the upsell (e.g., '$50', '€100 per night')."),
  })).describe("A list of currently available upsell opportunities."),
});
export type PersonalizedGuestCommunicationInput = z.infer<typeof PersonalizedGuestCommunicationInputSchema>;

const PersonalizedUpsellSuggestionSchema = z.object({
  name: z.string().describe("The name of the suggested upsell opportunity."),
  reason: z.string().describe("A brief explanation why this upsell is suitable for the guest, based on their preferences or history."),
  estimatedAdditionalRevenue: z.string().optional().describe("An estimate of the additional revenue this upsell could generate for the hotel, if applicable."),
});

const PersonalizedGuestCommunicationOutputSchema = z.object({
  suggestedUpsells: z.array(PersonalizedUpsellSuggestionSchema).describe("A list of personalized upsell suggestions for the guest."),
  personalizedMessage: z.string().describe("A customized, persuasive message to the guest, including the upsell suggestions and highlighting benefits."),
});
export type PersonalizedGuestCommunicationOutput = z.infer<typeof PersonalizedGuestCommunicationOutputSchema>;

export async function generatePersonalizedGuestCommunication(input: PersonalizedGuestCommunicationInput): Promise<PersonalizedGuestCommunicationOutput> {
  return personalizedGuestCommunicationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedGuestCommunicationPrompt',
  input: {schema: PersonalizedGuestCommunicationInputSchema},
  output: {schema: PersonalizedGuestCommunicationOutputSchema},
  prompt: `You are an AI assistant for a luxury hotel's Property Management System. Your goal is to help hotel managers enhance guest experience and increase ancillary revenue by suggesting personalized upsell opportunities and crafting customized, persuasive messages.\n\nThe current guest is named {{{guestName}}}.\nTheir known preferences are: {{{guestPreferences}}}.\nTheir past stay history summary: {{{guestPastStaysSummary}}}.\nThey are currently booked in a {{{currentRoomType}}} from {{{checkInDate}}} to {{{checkOutDate}}}.\n\nAvailable upsell opportunities are:\n{{#each availableUpsells}}\n- Name: {{{this.name}}}\n  Description: {{{this.description}}}\n  Price: {{{this.price}}}\n{{/each}}\n\nBased on the guest's profile, current booking, and the available upsells, please:\n1. Identify 1-3 highly relevant upsell opportunities. For each, provide the name, a brief reason why it's suitable for this guest, and an estimated additional revenue if known.\n2. Craft a warm, welcoming, and persuasive message addressed to {{{guestName}}}. The message should gently introduce the suggested upsells, highlighting how they can enhance their stay, and include a call to action. Ensure the tone is luxurious and personalized. Do not include any direct pricing in the message unless explicitly mentioned in the upsell's description.\n\nExample structure for upsell suggestions:\n- Name: Executive Suite Upgrade\n  Reason: Guest often books premium rooms and prefers extra space.\n  EstimatedAdditionalRevenue: $150\n\nExample personalized message:\n"Dear Mr./Ms. [Guest Name],\n\nWe are delighted to welcome you to [Hotel Name]!\n\nBased on your previous stays and preferences, we thought you might appreciate..."\n\nYour output should be a JSON object containing an array of suggestedUpsells and the personalizedMessage.`,
});

const personalizedGuestCommunicationFlow = ai.defineFlow(
  {
    name: 'personalizedGuestCommunicationFlow',
    inputSchema: PersonalizedGuestCommunicationInputSchema,
    outputSchema: PersonalizedGuestCommunicationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
