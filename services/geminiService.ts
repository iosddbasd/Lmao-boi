import { GoogleGenAI, Type, Modality } from "@google/genai";
import { VeoOperation, Flashcard } from '../types';

// FIX: Removed conflicting global declaration for `window.aistudio` to resolve TypeScript errors.
// The type definition is expected to be provided by the execution environment.

export const getGeminiAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateFlashcards(topic: string, count: number): Promise<Flashcard[]> {
  const ai = getGeminiAI();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-pro",
    contents: `Generate ${count} flashcards for the topic "${topic}". Each flashcard should have a term (front) and a definition (back).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            term: { type: Type.STRING, description: "The word or concept on the front of the flashcard." },
            definition: { type: Type.STRING, description: "The explanation or definition on the back of the flashcard." },
          },
          required: ["term", "definition"],
        },
      },
    },
  });

  const jsonText = response.text.trim();
  return JSON.parse(jsonText);
}

export async function generateImageFromText(prompt: string) {
  const ai = getGeminiAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: prompt }],
    },
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Không có hình ảnh nào được tạo");
}

export async function editImage(prompt: string, imageBase64: string, mimeType: string) {
  const ai = getGeminiAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: imageBase64, mimeType } },
        { text: prompt },
      ],
    },
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Không có hình ảnh nào được tạo từ chỉnh sửa");
}

export async function generateVideo(prompt: string, image?: { data: string; mimeType: string }) {
  const ai = getGeminiAI();
  let operation;
  if (image) {
      operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      image: {
        imageBytes: image.data,
        mimeType: image.mimeType,
      },
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });
  } else {
     operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });
  }
  return operation;
}

export async function pollVideoOperation(operation: VeoOperation): Promise<VeoOperation> {
    const ai = getGeminiAI();
    return await ai.operations.getVideosOperation({ operation: operation });
}

export async function fetchVideo(uri: string): Promise<string> {
    const response = await fetch(`${uri}&key=${process.env.API_KEY}`);
    const blob = await response.blob();
    return URL.createObjectURL(blob);
}