
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { WordDetails } from '../types';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates comprehensive study data for a word:
 * Definition, POS, Phonetic, Etymology, Mnemonic, and 10 Sentences.
 */
export const generateWordStudyData = async (word: string): Promise<WordDetails> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze the English word "${word}" for an English learner.
                 Provide the following in JSON format:
                 1. The word itself.
                 2. American IPA Phonetic transcription.
                 3. Part of Speech.
                 4. Chinese definition (concise).
                 5. Etymology (Word roots/origins) in Chinese.
                 6. A creative Mnemonic (memory method) in Chinese to help remember it.
                 7. 10 diverse example sentences (English) with Chinese translations.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            word: { type: Type.STRING },
            phonetic: { type: Type.STRING, description: "US IPA" },
            partOfSpeech: { type: Type.STRING },
            chineseDefinition: { type: Type.STRING },
            etymology: { type: Type.STRING, description: "In Chinese" },
            mnemonic: { type: Type.STRING, description: "In Chinese" },
            sentences: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  english: { type: Type.STRING },
                  chinese: { type: Type.STRING },
                },
                required: ["english", "chinese"],
              },
            },
          },
          required: ["word", "phonetic", "partOfSpeech", "chineseDefinition", "etymology", "mnemonic", "sentences"],
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as WordDetails;
    }
    throw new Error("No data returned from API");
  } catch (error) {
    console.error("Error generating word details:", error);
    throw error;
  }
};

/**
 * Generates speech audio for a given text using Gemini 2.5 Flash TTS.
 * Uses 'Kore' voice for a standard female American-sounding voice.
 */
export const generateSpeechForText = async (text: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { 
                voiceName: 'Kore' // Female American voice
            },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (!base64Audio) {
      throw new Error("No audio data returned from API");
    }
    
    return base64Audio;
  } catch (error) {
    console.error("Error generating speech:", error);
    throw error;
  }
};
