
import { GoogleGenAI } from "@google/genai";
import { TranslationMap } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Sends a map of key-value strings to the Gemini API for translation.
 * @param {TranslationMap} sourceMap - The object containing strings to translate.
 * @param {string} targetLanguage - The language to translate the values into.
 * @returns {Promise<TranslationMap>} - A promise that resolves to the translated map.
 */
export const translateTextMap = async (
  sourceMap: TranslationMap,
  targetLanguage: string
): Promise<TranslationMap> => {
    
  const prompt = `
    You are an expert translation API. Your task is to translate the values of a JSON object into a specified target language, maintaining the original keys.
    
    Instructions:
    1.  Receive a JSON object where keys are translation identifiers and values are strings in the source language.
    2.  Translate ONLY the string values to ${targetLanguage}.
    3.  DO NOT translate the keys.
    4.  Return a single, valid JSON object with the identical keys and the translated values.
    5.  Do not include any markdown formatting (like \`\`\`json), explanations, or any text outside of the JSON object itself. The entire output must be the JSON object.

    Source JSON to translate:
    ${JSON.stringify(sourceMap, null, 2)}
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
        },
    });

    const text = response.text;
    const translatedMap = JSON.parse(text);

    // Basic validation to ensure the AI returned a somewhat correct structure.
    const sourceKeys = Object.keys(sourceMap);
    const translatedKeys = Object.keys(translatedMap);

    if (sourceKeys.length !== translatedKeys.length || !sourceKeys.every(key => translatedKeys.includes(key))) {
      console.warn("Mismatch in keys between source and translation. The AI might have altered the keys. Attempting to recover.");
      const recoveredMap: TranslationMap = {};
      for (const key of sourceKeys) {
          recoveredMap[key] = translatedMap[key] || `[Translation missing for: ${key}]`;
      }
      return recoveredMap;
    }
    
    return translatedMap as TranslationMap;

  } catch (error) {
    console.error("Error translating with Gemini:", error);
    let errorMessage = "An error occurred during the translation process. Please check the console for details.";
    if (error instanceof Error) {
        errorMessage = `API Error: ${error.message}`;
        if (error instanceof SyntaxError) {
             errorMessage = "Failed to parse the translation response from the AI. It returned invalid JSON.";
        }
    }
    throw new Error(errorMessage);
  }
};
