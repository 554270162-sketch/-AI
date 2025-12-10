import { GoogleGenAI, Chat } from "@google/genai";

// Initialize AI Client
const getAiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

// --- Helper: Convert File to Base64 ---
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
};

// --- 1. Text to Image (Imagen) ---
export const generateImage = async (prompt: string, aspectRatio: string): Promise<string> => {
  const ai = getAiClient();
  const response = await ai.models.generateImages({
    model: 'imagen-4.0-generate-001',
    prompt: prompt,
    config: {
      numberOfImages: 1,
      outputMimeType: 'image/jpeg',
      aspectRatio: aspectRatio,
    },
  });

  const base64Image = response.generatedImages?.[0]?.image?.imageBytes;
  if (!base64Image) {
    throw new Error("No image generated.");
  }

  return `data:image/jpeg;base64,${base64Image}`;
};

// --- 2. Image to Image / Edit (Gemini Flash Image) ---
export const editImageWithPrompt = async (
  originalImageBase64: string, 
  prompt: string, 
  mimeType: string = 'image/png'
): Promise<string> => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: originalImageBase64,
            mimeType: mimeType,
          },
        },
        {
          text: `Edit this image based on the following instruction: ${prompt}. Return the result as an image.`,
        },
      ],
    },
  });

  let outputImageUrl = '';
  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        outputImageUrl = `data:image/png;base64,${part.inlineData.data}`;
        break;
      }
    }
  }

  if (!outputImageUrl) {
    throw new Error("Model did not return an image. It might have returned text only.");
  }

  return outputImageUrl;
};

// --- 3. Image to Video (Veo) ---
export const generateVideoFromImage = async (
  imageBase64: string, 
  mimeType: string, 
  prompt: string,
  resolution: string = '720p'
): Promise<string> => {
  if (window.aistudio) {
    const hasKey = await window.aistudio.hasSelectedApiKey();
    if (!hasKey) {
        throw new Error("API_KEY_REQUIRED");
    }
  }

  const ai = getAiClient();
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: prompt || "Animate this image cinematically", 
    image: {
      imageBytes: imageBase64,
      mimeType: mimeType,
    },
    config: {
      numberOfVideos: 1,
      resolution: resolution === '1080p' ? '1080p' : '720p',
      aspectRatio: '16:9',
    }
  });

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) throw new Error("Video generation failed: No URI returned.");

  const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  if (!videoResponse.ok) throw new Error("Failed to download generated video.");
  
  const videoBlob = await videoResponse.blob();
  return URL.createObjectURL(videoBlob);
};

// --- 4. Chat Assistant ---
export const createChatSession = () => {
    const ai = getAiClient();
    return ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: "You are a helpful AI assistant embedded in a creative studio app. You are knowledgeable, polite, and can help with script writing, translation, and creative brainstorming. Please respond in the same language as the user's input.",
        }
    });
};
