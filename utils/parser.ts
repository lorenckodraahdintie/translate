
import { TranslationMap } from '../types';

/**
 * Parses a string from a typical PHP language file that returns an array.
 * This parser uses regex and is designed for simple key-value structures.
 * It may not handle complex PHP syntax like comments or concatenated strings.
 * @param {string} content - The string content of the PHP file.
 * @returns {TranslationMap} - An object representing the key-value pairs.
 * @throws {Error} - If no valid translation entries are found.
 */
export const parsePhpLanguageFile = (content: string): TranslationMap => {
  const translations: TranslationMap = {};
  
  // Regex to find 'key' => 'value' or "key" => "value" pairs.
  // Handles single and double quotes, and escaped quotes within the value string.
  const regex = /(['"])(.*?)\1\s*=>\s*(['"])((?:\\.|[^"'\\])*?)\3/g;
  
  let match;
  while ((match = regex.exec(content)) !== null) {
    const key = match[2];
    // Un-escape quotes that might be in the PHP value string.
    const value = match[4].replace(/\\'/g, "'").replace(/\\"/g, '"');
    translations[key] = value;
  }
  
  if (Object.keys(translations).length === 0) {
    throw new Error("Could not find any valid translation entries. Please ensure the file is a valid PHP language file returning an array.");
  }

  return translations;
};
