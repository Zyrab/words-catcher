package expo.modules.wordscatchertranslation

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.Promise
import com.google.mlkit.nl.translate.TranslateLanguage
import com.google.mlkit.nl.translate.Translation
import com.google.mlkit.nl.translate.Translator
import com.google.mlkit.nl.translate.TranslatorOptions
import com.google.mlkit.common.model.DownloadConditions

class WordsCatcherTranslationModule : Module() {
  // This holds our active translator so we don't have to keep reopening it
  private var activeTranslator: Translator? = null

  override fun definition() = ModuleDefinition {
    Name("WordsCatcherTranslation")

    AsyncFunction("verifyAndDownload") { sourceLang: String, targetLang: String, promise: Promise ->
      val source = TranslateLanguage.fromLanguageTag(sourceLang)
      val target = TranslateLanguage.fromLanguageTag(targetLang)

      if (source == null || target == null) {
         promise.reject("LANG_UNSUPPORTED", "Unsupported language.", null)
         return@AsyncFunction
      }

      // Close any old translator if the user switched languages
      activeTranslator?.close()

      val options = TranslatorOptions.Builder()
        .setSourceLanguage(source)
        .setTargetLanguage(target)
        .build()

      val translator = Translation.getClient(options)
      val conditions = DownloadConditions.Builder().build()

      // Download if needed, and save the translator to our variable
      translator.downloadModelIfNeeded(conditions)
        .addOnSuccessListener {
          activeTranslator = translator // Keep it open and ready!
          promise.resolve(true)
        }
        .addOnFailureListener { exception ->
          promise.reject("DOWNLOAD_ERROR", "Failed to download", exception)
        }
    }

    AsyncFunction("translateText") { text: String, promise: Promise ->
      val translator = activeTranslator

      if (translator == null) {
        promise.reject("NOT_READY", "Translator not initialized. Call verifyAndDownload first.", null)
        return@AsyncFunction
      }

      translator.translate(text)
        .addOnSuccessListener { translatedText ->
          promise.resolve(translatedText)
        }
        .addOnFailureListener { exception ->
          promise.reject("TRANSLATION_ERROR", "Translation failed", exception)
        }
    }

    // A simple synchronous function to clean up when the user leaves the screen
    Function("closeTranslator") {
      activeTranslator?.close()
      activeTranslator = null
    }
  }
}