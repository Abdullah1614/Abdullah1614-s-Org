import { GoogleGenAI, GenerateContentResponse } from '@google/genai';

/**
 * Sends a message to the Gemini API and receives a response.
 *
 * @param prompt The user's input message.
 * @param useThinkingMode If true, uses gemini-2.5-pro with a high thinking budget for complex queries.
 * @returns A promise that resolves to the model's text response.
 * @throws An error if the API call fails or no API key is available.
 */
export async function sendMessage(prompt: string, useThinkingMode: boolean): Promise<string> {
  if (!process.env.API_KEY) {
    throw new Error('API_KEY is not defined. Please ensure it is set as an environment variable.');
  }

  // Create a new GoogleGenAI instance right before making an API call
  // to ensure it always uses the most up-to-date API key.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const modelConfig: { model: string; config?: Record<string, unknown> } = {
    model: 'gemini-2.5-flash', // Default model for basic tasks
  };

  if (useThinkingMode) {
    modelConfig.model = 'gemini-2.5-pro'; // Model for complex tasks
    modelConfig.config = {
      thinkingConfig: {
        thinkingBudget: 32768, // Max thinking budget for gemini-2.5-pro
      },
    };
  }

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: modelConfig.model,
      // The 'contents' field expects an array of content parts.
      contents: [{ parts: [{ text: prompt }] }],
      config: modelConfig.config,
    });
    return response.text;
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    if (error instanceof Error && error.message.includes("Requested entity was not found.")) {
      // This is a specific error indicating an API key issue, prompt user to re-select.
      // In a real app, you'd likely trigger a UI flow to re-select the key.
      console.warn("API key might be invalid or needs re-selection. Please try again.");
      throw new Error("API key invalid or needs re-selection. Please try again.");
    }
    throw new Error('Failed to get response from Gemini API.');
  }
}