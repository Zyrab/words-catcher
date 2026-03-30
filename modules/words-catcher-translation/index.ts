import { requireNativeModule } from 'expo-modules-core';

// This grabs the Kotlin module we just created
const WordsCatcherTranslation = requireNativeModule('WordsCatcherTranslation');

/**
 * Downloads the language models if missing, and opens the translator.
 * Use this to show a loading spinner in your app until it finishes.
 */
export async function verifyAndDownload(sourceLang: string, targetLang: string): Promise<boolean> {
  return await WordsCatcherTranslation.verifyAndDownload(sourceLang, targetLang);
}

/**
 * Instantly translates a word using the already-open translator.
 */
export async function translateText(text: string): Promise<string> {
  return await WordsCatcherTranslation.translateText(text);
}

/**
 * Closes the translator to free up phone memory. 
 * Call this when the user leaves the translation screen.
 */
export function closeTranslator(): void {
  WordsCatcherTranslation.closeTranslator();
}