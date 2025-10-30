
import { TranslationMap } from '../types';

/**
 * Generates a PHP language file content string from a translation map.
 * @param {TranslationMap} translations - The key-value pairs to include in the file.
 * @returns {string} - A string formatted as a PHP file returning an array.
 */
export const generatePhpFileContent = (translations: TranslationMap): string => {
  let content = '<?php\n\nreturn [\n';
  
  for (const key in translations) {
    if (Object.prototype.hasOwnProperty.call(translations, key)) {
      // Escape single quotes within the value for valid PHP syntax
      const value = translations[key].replace(/'/g, "\\'");
      content += `    '${key}' => '${value}',\n`;
    }
  }

  content += '];\n';
  return content;
};

/**
 * Triggers a file download in the browser.
 * @param {string} content - The content of the file to download.
 * @param {string} fileName - The name of the file.
 * @param {string} mimeType - The MIME type of the file.
 */
export const downloadFile = (content: string, fileName:string, mimeType: string = 'application/php'): void => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
