import { GoogleGenAI, Type } from "@google/genai";
import { AiParsedBooking } from "../types";

const parsePromptWithGemini = async (promptText: string): Promise<AiParsedBooking | null> => {
  if (!process.env.API_KEY) {
    console.warn("Gemini API Key is missing.");
    return null;
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // We want to extract structured booking intent from natural language
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Extract booking details from this user request: "${promptText}". 
      Current date is ${new Date().toDateString()}.
      If a specific year is not mentioned, assume the current year or next occurrences.
      If information is missing, leave it null.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Purpose of the meeting" },
            date: { type: Type.STRING, description: "Date in YYYY-MM-DD format" },
            startTime: { type: Type.STRING, description: "Start time in HH:mm (24hr) format" },
            durationMinutes: { type: Type.INTEGER, description: "Duration in minutes" },
            attendees: { type: Type.INTEGER, description: "Number of people" },
            roomType: { type: Type.STRING, description: "Preferred room type (e.g. conference, meeting)" }
          }
        }
      }
    });

    if (response.text) {
        return JSON.parse(response.text) as AiParsedBooking;
    }
    return null;

  } catch (error) {
    console.error("Gemini AI parsing failed:", error);
    return null;
  }
};

export const GeminiService = {
  parsePromptWithGemini
};