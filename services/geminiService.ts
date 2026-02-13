import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { OX_AI_SYSTEM_INSTRUCTION } from "../constants";
import { OXMode, Attachment } from "../types";

// Initialize the API client
// Note: process.env.API_KEY must be available in the build environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateOXResponse = async (
  prompt: string,
  mode: OXMode,
  attachments: Attachment[] = []
): Promise<string> => {
  try {
    const modelId = 'gemini-3-flash-preview';

    // Construct the full prompt context
    const modeContext = `\n\nCURRENT ACTIVE MODE: ${mode}\nUSER INPUT: ${prompt}`;
    
    const parts: any[] = [];
    
    // Add attachments if they exist
    if (attachments.length > 0) {
      attachments.forEach(att => {
        parts.push({
          inlineData: {
            mimeType: att.mimeType,
            data: att.data
          }
        });
      });
    }

    // Add text prompt
    parts.push({ text: modeContext });

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: parts
      },
      config: {
        systemInstruction: OX_AI_SYSTEM_INSTRUCTION,
        temperature: 0.7, // Balanced for creativity and structure
      },
    });

    return response.text || "NO RESPONSE GENERATED";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return `[SYSTEM ERROR]\nCould not execute task. Reason: ${error instanceof Error ? error.message : "Unknown error"}\n[CONFIDENCE] 0`;
  }
};