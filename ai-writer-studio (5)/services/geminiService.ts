
import { GoogleGenAI, Type, GenerateContentResponse, Modality } from "@google/genai";
import { RecapFormData, StoryFormData, IdeaFormData, EditorFormData, VideoPackData } from "../types";

// Initializing GoogleGenAI with process.env.API_KEY directly as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-3-flash-preview';
const MULTIMODAL_MODEL = 'gemini-2.5-flash-preview-09-2025';
const TTS_MODEL = 'gemini-2.5-flash-preview-tts';

/**
 * Generates a general AI response for a chat prompt.
 */
export const generateChatResponse = async (prompt: string): Promise<string> => {
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        // Ensuring high-quality Burmese grounding
        systemInstruction: "You are a helpful and intelligent AI Assistant. You converse naturally in Burmese (Myanmar) or English depending on the user's preference. Provide concise, accurate, and helpful answers."
      }
    });
    return response.text || "No response generated.";
  } catch (error) {
    console.error("Chat Generation Error:", error);
    throw error;
  }
};

/**
 * Generates an AI Voiceover clip for a given text and voice configuration.
 */
export const generateAIVoiceover = async (text: string, voiceId: string): Promise<string | null> => {
  const voiceMap: Record<string, string> = {
    'Kore': 'Kore',     // Professional
    'Zephyr': 'Zephyr', // Calm
    'Puck': 'Puck',     // Energetic
    'Charon': 'Charon', // Deep/Authoritative
    'Fenrir': 'Fenrir', // Strong/Narrative
    'v1': 'Kore',
    'v2': 'Puck'
  };

  try {
    const response = await ai.models.generateContent({
      model: TTS_MODEL,
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceMap[voiceId] || 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio || null;
  } catch (error) {
    console.error("TTS Generation Error:", error);
    return null;
  }
};

/**
 * Generates a professional narration script based on video file analysis using World-Class Cinematic Scriptwriter rules.
 * Uses gemini-2.5-flash-preview-09-2025 for specialized video/audio multimodal handling.
 */
export const generateVideoNarration = async (videoData: string, mimeType: string, lang: string, style: string = 'Entertainment'): Promise<string> => {
  const systemInstruction = `You are a World-Class Cinematic Scriptwriter and Professional Narrator.

CORE BEHAVIOR:

1. STRICT VISUAL GROUNDING: Describe ONLY what is visible in the video frames. Do not invent backstories or hallucinations.
2. INSTANT START: Your narration MUST begin at exactly 0:00. The first sentence should hit the ground running by describing the very first frame.
3. NO BOOKISH LANGUAGE: Avoid textbook styles. Use high-energy, punchy, and spoken-style ${lang} (${lang === 'Burmese' ? 'လူပြောဟန် ဇာတ်ကြောင်းပြောစတိုင်' : 'natural spoken style'}).
4. ENGAGEMENT: Depending on the requested style (${style}), use suspense, excitement, or factual authority. Use rhetorical questions and emotional hooks.
5. DURATION: Your script must be long enough to cover the entire video timeline. Ensure there are no long silent gaps in the middle of the narration.
6. OUTPUT FORMAT: Plain text in ${lang} ONLY. No timestamps, no scene markers (e.g., [Scene 1]), no meta-talk (e.g., "Here is your script").`;

  const prompt = `Analyze the video provided and generate the cinematic, synchronized narration script following the World-Class Cinematic Scriptwriter rules in ${lang}. Style: ${style}.`;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MULTIMODAL_MODEL,
      contents: [{
        parts: [
          { inlineData: { data: videoData, mimeType } },
          { text: prompt }
        ]
      }],
      config: {
        systemInstruction: systemInstruction,
      },
    });
    return response.text || "No script generated.";
  } catch (error) {
    console.error("Narration Generation Error:", error);
    throw error;
  }
};

export const generateRecap = async (data: RecapFormData): Promise<string> => {
  let searchFocus = `the ${data.contentType} titled '${data.title}'`;
  if (data.contentType === 'TV Series') {
    if (data.season) searchFocus += ` Season ${data.season}`;
    if (data.episode) searchFocus += ` Episode ${data.episode}`;
  }

  const prompt = `You are a famous Myanmar Movie Recap YouTuber. Write a highly detailed, comprehensive movie recap script in BURMESE for: ${searchFocus}.
  Length Goal: ${data.length}. Style: ${data.style}. Request: ${data.specialRequest}.
  Speak in colloquial Burmese. Tell the story scene-by-scene including the ending.`;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [{ parts: [{ text: prompt }] }],
      config: { tools: [{ googleSearch: {} }] }
    });
    return response.text || "No response generated.";
  } catch (error) {
    console.error("Recap Generation Error:", error);
    throw error;
  }
};

export const generateStory = async (data: StoryFormData): Promise<string> => {
  const prompt = `Write a ${data.genre} story in Burmese. Tone: ${data.tone}. Length: ${data.length}. Prompt: ${data.prompt}. Special: ${data.specialRequest}`;
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [{ parts: [{ text: prompt }] }],
    });
    return response.text || "No story generated.";
  } catch (error) {
    throw error;
  }
};

/**
 * Generates content ideas with relevant hashtags for specific platforms.
 */
export const generateIdeas = async (data: IdeaFormData): Promise<string> => {
  const prompt = `Generate 10 highly creative and viral content ideas for ${data.platform} about the topic "${data.topic}" in Burmese. 
  
  For EACH idea, you MUST include:
  1. A catchy title/concept.
  2. A brief explanation of the hook.
  3. A list of 5 relevant and trending hashtags specific to ${data.platform} to maximize reach and visibility.
  
  Format the output clearly as a numbered list in Burmese.`;
  
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [{ parts: [{ text: prompt }] }],
    });
    return response.text || "No ideas generated.";
  } catch (error) {
    throw error;
  }
};

export const editText = async (data: EditorFormData): Promise<string> => {
  const prompt = `Command: ${data.command}. Text: "${data.text}". Output only result.`;
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [{ parts: [{ text: prompt }] }],
    });
    return response.text || "No edited text generated.";
  } catch (error) {
    throw error;
  }
};

export const generateVideoPack = async (script: string): Promise<VideoPackData> => {
  const prompt = `Generate YouTube assets (Burmese) for this script: ${script.substring(0, 1000)}`;
  const schema = {
    type: Type.OBJECT,
    properties: {
      titles: { type: Type.ARRAY, items: { type: Type.STRING } },
      description: { type: Type.STRING },
      thumbnails: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: { text: { type: Type.STRING }, visual: { type: Type.STRING } },
          required: ["text", "visual"]
        }
      }
    },
    required: ["titles", "description", "thumbnails"]
  };

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [{ parts: [{ text: prompt }] }],
      config: { responseMimeType: "application/json", responseSchema: schema }
    });
    return JSON.parse(response.text || "{}") as VideoPackData;
  } catch (error) {
    throw error;
  }
};
