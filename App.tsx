
import React, { useState, useMemo } from 'react';
import { TranslationMap } from './types';
import { parsePhpLanguageFile } from './utils/parser';
import { translateTextMap } from './services/geminiService';
import { generatePhpFileContent, downloadFile } from './utils/file';

const TranslateIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 5h12M9 3v2m1.06 7.125A9 9 0 0121 12a9 9 0 01-9 9m-9-9a9 9 0 009 9m-9-9H3m18 0h-2.06M12 3v1m0 18v-1m-4-2.06L6.94 16M17.06 6.94L16 8m-1.06-1.06L14 6m-4 8a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
);

const DownloadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

const LoadingSpinner = () => (
    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

function App() {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceTranslations, setSourceTranslations] = useState<TranslationMap | null>(null);
  const [targetLanguage, setTargetLanguage] = useState<string>('Spanish');
  const [translatedPhpContent, setTranslatedPhpContent] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.name.endsWith('.php')) {
        setSourceFile(file);
        setError(null);
        setTranslatedPhpContent(null);
        setSourceTranslations(null);
        const reader = new FileReader();
        reader.onload = (e) => {
          const content = e.target?.result as string;
          try {
            const parsed = parsePhpLanguageFile(content);
            setSourceTranslations(parsed);
          } catch (err: any) {
            setError(err.message);
            setSourceFile(null);
            setSourceTranslations(null);
          }
        };
        reader.readAsText(file);
      } else {
        setError('Invalid file type. Please upload a .php file.');
        setSourceFile(null);
        setSourceTranslations(null);
      }
    }
  };

  const handleTranslate = async () => {
    if (!sourceTranslations || !targetLanguage) {
      setError('Please upload a file and specify a target language.');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setTranslatedPhpContent(null);

    try {
      const translatedMap = await translateTextMap(sourceTranslations, targetLanguage);
      const phpContent = generatePhpFileContent(translatedMap);
      setTranslatedPhpContent(phpContent);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (translatedPhpContent && sourceFile) {
        const langCode = targetLanguage.substring(0, 2).toLowerCase();
        const newFileName = sourceFile.name.replace(/^[a-zA-Z]{2,3}(_|-)?/, `${langCode}$1`);
        downloadFile(translatedPhpContent, newFileName);
    }
  };

  const translationKeyCount = useMemo(() => {
    return sourceTranslations ? Object.keys(sourceTranslations).length : 0;
  }, [sourceTranslations]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
            PHP Language File Translator
          </h1>
          <p className="mt-2 text-lg text-gray-400">
            Automate your localization workflow with AI.
          </p>
        </header>

        <main className="bg-gray-800 shadow-2xl rounded-lg p-6 md:p-8 space-y-6">
          {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-300 px-4 py-3 rounded-lg" role="alert">
              <strong className="font-bold">Error: </strong>
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">1. Upload Source `language.php` File</label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-md">
                  <div className="space-y-1 text-center">
                    <svg className="mx-auto h-12 w-12 text-gray-500" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                      <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <div className="flex text-sm text-gray-400 justify-center">
                      <label htmlFor="file-upload" className="relative cursor-pointer bg-gray-700 rounded-md font-medium text-purple-400 hover:text-purple-300 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-offset-gray-800 focus-within:ring-purple-500 px-2">
                        <span>Upload a file</span>
                        <input id="file-upload" name="file-upload" type="file" className="sr-only" accept=".php" onChange={handleFileChange} />
                      </label>
                    </div>
                    <p className="text-xs text-gray-500">PHP files only</p>
                  </div>
                </div>
                {sourceFile && (
                  <div className="mt-4 text-center bg-gray-700 p-3 rounded-lg">
                    <p className="text-sm font-medium text-gray-200">
                      <span className="font-bold">File:</span> {sourceFile.name}
                    </p>
                    <p className="text-xs text-gray-400">{translationKeyCount} translation keys found.</p>
                  </div>
                )}
              </div>
              
              <div>
                <label htmlFor="language" className="block text-sm font-medium text-gray-300 mb-2">2. Select Target Language</label>
                <input
                  type="text"
                  name="language"
                  id="language"
                  value={targetLanguage}
                  onChange={(e) => setTargetLanguage(e.target.value)}
                  className="bg-gray-700 border border-gray-600 text-white placeholder-gray-400 text-sm rounded-lg focus:ring-purple-500 focus:border-purple-500 block w-full p-2.5"
                  placeholder="e.g., Japanese, French, German"
                  disabled={isLoading}
                />
              </div>

              <div>
                <button
                  onClick={handleTranslate}
                  disabled={!sourceFile || isLoading || !targetLanguage || !sourceTranslations}
                  className="w-full flex items-center justify-center px-4 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-purple-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
                >
                  {isLoading ? <LoadingSpinner /> : <TranslateIcon />}
                  {isLoading ? 'Translating...' : 'Translate File'}
                </button>
              </div>
            </div>

            <div className="space-y-6">
                <label className="block text-sm font-medium text-gray-300">3. Translated Output</label>
                <div className="relative h-96">
                    <textarea
                        readOnly
                        value={translatedPhpContent || 'Translation will appear here...'}
                        className="w-full h-full p-4 font-mono text-sm bg-gray-900 border border-gray-600 rounded-md resize-none focus:ring-purple-500 focus:border-purple-500"
                        placeholder="Translation will appear here..."
                    />
                </div>
                <button
                    onClick={handleDownload}
                    disabled={!translatedPhpContent || isLoading}
                    className="w-full flex items-center justify-center px-4 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-green-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
                >
                    <DownloadIcon />
                    Download Translated File
                </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
