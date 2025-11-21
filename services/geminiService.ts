import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Scene } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const STORY_SYSTEM_INSTRUCTION = `
You are a master storyteller of Chinese history, specifically the Three Kingdoms period.
Your task is to create a storyboard for a traditional Chinese 'Lianhuanhua' (comic book) about the later years of General Zhao Yun (Zhao Zilong).
Focus on themes of loyalty, bravery in old age, and his legendary status (e.g., the Battle of Fengming Mountain or his peaceful passing).
The narrative should be concise, poetic, and written in a style suitable for a comic book caption.
Generate exactly 6 distinct scenes.
For the imagePrompt, provide a detailed description of the visual scene suitable for an AI image generator, emphasizing 'Chinese traditional ink wash painting style, black and white line art, ancient chinese warrior'.
`;

export const generateStoryScript = async (): Promise<Omit<Scene, 'id' | 'isLoadingImage'>[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Generate a 6-scene storyboard about Zhao Yun's old age.",
      config: {
        systemInstruction: STORY_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              narrative: { type: Type.STRING },
              imagePrompt: { type: Type.STRING }
            },
            required: ["title", "narrative", "imagePrompt"]
          }
        }
      }
    });

    if (!response.text) {
        throw new Error("No text returned from story generation");
    }

    const data = JSON.parse(response.text);
    return data;
  } catch (error) {
    console.error("Error generating story:", error);
    throw error;
  }
};

export const generateSceneImage = async (prompt: string): Promise<string> => {
  try {
    const finalPrompt = `Traditional Chinese Lianhuanhua style, black and white ink drawing, line art, masterpiece, high contrast, rough paper texture. ${prompt}`;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [{ text: finalPrompt }]
      },
      config: {
        imageConfig: {
            aspectRatio: "4:3"
        }
      }
    });

    // Find the image part
    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
        const parts = candidates[0].content.parts;
        for (const part of parts) {
            if (part.inlineData && part.inlineData.data) {
                return `data:image/png;base64,${part.inlineData.data}`;
            }
        }
    }
    
    throw new Error("No image generated");
  } catch (error) {
    console.error("Error generating image:", error);
    // Return a placeholder if generation fails to keep the UI intact
    return "https://picsum.photos/800/600?grayscale&blur=2"; 
  }
};
