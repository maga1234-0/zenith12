'use server';
/**
 * @fileOverview Extracts guest information from identification documents.
 *
 * - extractGuestInfo - A function that handles the guest information extraction process.
 * - GuestInfoExtractionInput - The input type for the extractGuestInfo function.
 * - GuestInfoExtractionOutput - The return type for the extractGuestInfo function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GuestInfoExtractionInputSchema = z.object({
  documentImage: z
    .string()
    .describe(
      "A photo of a guest's identification document (e.g., passport, national ID), as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type GuestInfoExtractionInput = z.infer<typeof GuestInfoExtractionInputSchema>;

const GuestInfoExtractionOutputSchema = z.object({
  fullName: z.string().describe('The full name of the guest as it appears on the document.'),
  dateOfBirth: z.string().describe('The date of birth of the guest in YYYY-MM-DD format.'),
  nationality: z.string().describe('The nationality of the guest.'),
  documentType: z.string().describe('The type of identification document (e.g., Passport, National ID).'),
  documentNumber: z.string().describe('The identification document number.'),
  gender: z.string().optional().describe('The gender of the guest, if available on the document.'),
  placeOfIssue: z.string().optional().describe('The place where the document was issued, if available.'),
  dateOfIssue: z.string().optional().describe('The date when the document was issued in YYYY-MM-DD format, if available.'),
  dateOfExpiry: z.string().optional().describe('The date when the document expires in YYYY-MM-DD format, if available.'),
});
export type GuestInfoExtractionOutput = z.infer<typeof GuestInfoExtractionOutputSchema>;

export async function extractGuestInfo(input: GuestInfoExtractionInput): Promise<GuestInfoExtractionOutput> {
  return automatedGuestInfoExtractionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'extractGuestInfoPrompt',
  input: {schema: GuestInfoExtractionInputSchema},
  output: {schema: GuestInfoExtractionOutputSchema},
  prompt: `You are an expert assistant for extracting personal information from identification documents.
Analyze the provided image of an identification document and extract the following information:
- Full Name
- Date of Birth (format YYYY-MM-DD)
- Nationality
- Document Type (e.g., Passport, National ID)
- Document Number
- Gender (if available)
- Place of Issue (if available)
- Date of Issue (format YYYY-MM-DD, if available)
- Date of Expiry (format YYYY-MM-DD, if available)

If any information is not present on the document, omit it or leave it empty based on the schema.

Document Image: {{media url=documentImage}}`,
});

const automatedGuestInfoExtractionFlow = ai.defineFlow(
  {
    name: 'automatedGuestInfoExtractionFlow',
    inputSchema: GuestInfoExtractionInputSchema,
    outputSchema: GuestInfoExtractionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('Failed to extract guest information.');
    }
    return output;
  }
);
