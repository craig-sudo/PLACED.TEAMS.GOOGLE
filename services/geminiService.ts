
import { GoogleGenAI, Chat, GenerateContentResponse, Modality, Type } from "@google/genai";
// FIX: Removed `LiveSession` from `@google/genai` import and added it to local types import.
import { ChatMessage, AspectRatio, VideoAspectRatio, LiveSession } from '../types';

let ai: GoogleGenAI;
// FIX: Export getAi to be used in other parts of the application.
export const getAi = () => {
    if (!ai) {
        if (!process.env.API_KEY) {
            throw new Error("API_KEY environment variable not set");
        }
        ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
    return ai;
};

// Use on-demand AI instance for Veo to ensure latest key is used
const getVeoAi = () => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set");
    }
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
}

// CHAT
let chat: Chat | null = null;
export const startChat = (): Chat => {
    if (!chat) {
        const ai = getAi();
        chat = ai.chats.create({ 
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: "You are a helpful assistant for a construction contracting business. Be concise and professional."
            }
        });
    }
    return chat;
};

export const sendMessageToChat = async (message: string): Promise<GenerateContentResponse> => {
    const chatInstance = startChat();
    return await chatInstance.sendMessage({ message });
};

// IMAGE GENERATION (Imagen)
export const generateImage = async (prompt: string, aspectRatio: AspectRatio): Promise<string> => {
    const ai = getAi();
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt,
        config: {
            numberOfImages: 1,
            outputMimeType: 'image/jpeg',
            aspectRatio,
        },
    });
    return response.generatedImages[0].image.imageBytes;
};

// IMAGE EDITING
export const editImage = async (prompt: string, imageBase64: string, mimeType: string): Promise<string> => {
    const ai = getAi();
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
    const part = response.candidates?.[0]?.content?.parts?.[0];
    if (part?.inlineData) {
        return part.inlineData.data;
    }
    throw new Error("No image returned from API");
};

// IMAGE UNDERSTANDING
export const analyzeImage = async (prompt: string, imageBase64: string, mimeType: string): Promise<string> => {
    const ai = getAi();
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
            parts: [
                { inlineData: { data: imageBase64, mimeType } },
                { text: prompt },
            ],
        },
    });
    return response.text;
};

// VIDEO UNDERSTANDING
export const analyzeVideo = async (prompt: string, videoBase64: string, mimeType: string): Promise<string> => {
    const ai = getAi();
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: {
            parts: [
                { inlineData: { data: videoBase64, mimeType } },
                { text: prompt },
            ],
        },
    });
    return response.text;
};

// LOW-LATENCY
export const getQuickResponse = async (prompt: string): Promise<string> => {
    const ai = getAi();
    const response = await ai.models.generateContent({
        // FIX: Use correct model name for gemini flash lite.
        model: 'gemini-flash-lite-latest',
        contents: prompt,
    });
    return response.text;
};

// THINKING MODE
export const getComplexResponse = async (prompt: string): Promise<string> => {
    const ai = getAi();
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: prompt,
        config: {
            thinkingConfig: { thinkingBudget: 32768 },
        },
    });
    return response.text;
};

// AUDIO TRANSCRIPTION
export const transcribeAudio = async (audioBase64: string, mimeType: string): Promise<string> => {
    const ai = getAi();
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
            parts: [
                { text: "Transcribe the following audio:" },
                { inlineData: { data: audioBase64, mimeType } },
            ],
        },
    });
    return response.text;
};

// TEXT-TO-SPEECH (TTS)
export const generateSpeech = async (text: string): Promise<string> => {
    const ai = getAi();
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-preview-tts',
        contents: [{ parts: [{ text: `Say this in a clear, professional tone: ${text}` }] }],
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
            },
        },
    });
    const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!audioData) {
        throw new Error("No audio data returned");
    }
    return audioData;
};

// VIDEO GENERATION (Veo)
export const generateVideo = async (prompt: string, imageBase64: string, mimeType: string, aspectRatio: VideoAspectRatio) => {
    const ai = getVeoAi();
    let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt,
        image: {
            imageBytes: imageBase64,
            mimeType: mimeType,
        },
        config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: aspectRatio,
        }
    });

    while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) {
        throw new Error("Video generation failed or returned no link.");
    }
    
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set for fetching video");
    }

    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    if (!response.ok) {
        throw new Error(`Failed to fetch video: ${response.statusText}`);
    }
    const videoBlob = await response.blob();
    return URL.createObjectURL(videoBlob);
};
