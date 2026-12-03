
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { ImageSize, AspectRatio } from "../types";

/**
 * Ensures the user has selected an API key for high-quality Pro models.
 */
export const ensureProKey = async (): Promise<boolean> => {
  if (typeof window.aistudio === 'undefined') return true; // Fallback for local dev if not in environment
  
  const hasKey = await window.aistudio.hasSelectedApiKey();
  if (!hasKey) {
    await window.aistudio.openSelectKey();
    return true; // Assume success after opening dialog
  }
  return true;
};

/**
 * Generates high-quality images using gemini-3-pro-image-preview.
 */
export const generateHighQualityImage = async (params: {
  prompt: string;
  size: ImageSize;
  aspectRatio: AspectRatio;
}): Promise<string | null> => {
  await ensureProKey();
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [{ text: params.prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: params.aspectRatio,
          imageSize: params.size,
        },
        tools: [{ googleSearch: {} }] // Pro supports search tools
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error: any) {
    if (error.message?.includes("Requested entity was not found")) {
      await window.aistudio.openSelectKey();
    }
    throw error;
  }
};

/**
 * Edits an image or places a logo on a mockup using gemini-2.5-flash-image.
 */
export const editWithGemini = async (
  baseImageBase64: string,
  prompt: string,
  mimeType: string = 'image/png'
): Promise<string | null> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const imagePart = {
    inlineData: {
      data: baseImageBase64.split(',')[1] || baseImageBase64,
      mimeType: mimeType,
    },
  };

  const textPart = { text: prompt };

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts: [imagePart, textPart] },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
};
