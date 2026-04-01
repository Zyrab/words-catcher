import React, { useState, useEffect } from "react";
import { View, StyleSheet, ActivityIndicator } from "react-native";
import { useSQLiteContext } from "expo-sqlite";
import { getSettings, insertWord } from "../db/queries";
import { verifyAndDownload, translateText } from "../../modules/words-catcher-translation";
import { useSettings } from "../context/settings-context";
import { useTranslation } from "react-i18next";
import ScreenContainer from "../components/ui/screen-container";
import StyledText from "../components/ui/styled-text";
import Button from "../components/ui/button";
import Icon from "../components/ui/icon";
import Input from "../components/ui/input";

export default function AddWordScreen() {
  const db = useSQLiteContext();
  const { colors } = useSettings();
  const { t } = useTranslation();

  // 1. Language States
  const [nativeLang, setNativeLang] = useState("");
  const [learningLang, setLearningLang] = useState("");
  const [isSwapped, setIsSwapped] = useState(false);

  // 2. Input/Output States
  const [inputText, setInputText] = useState("");
  const [debouncedText, setDebouncedText] = useState("");
  const [translatedText, setTranslatedText] = useState("");

  const [isTranslatorReady, setIsTranslatorReady] = useState(false);

  useEffect(() => {
    const settings = getSettings(db);
    if (settings["nativeLang"] && settings["learningLang"]) {
      setNativeLang(settings["nativeLang"]);
      setLearningLang(settings["learningLang"]);
    }
  }, [db]);

  useEffect(() => {
    async function setupTranslator() {
      if (!nativeLang || !learningLang) return;

      setIsTranslatorReady(false);
      const currentSource = isSwapped ? learningLang : nativeLang;
      const currentTarget = isSwapped ? nativeLang : learningLang;

      try {
        await verifyAndDownload(currentSource, currentTarget);
        setIsTranslatorReady(true);

        if (debouncedText) {
          const result = await translateText(debouncedText);
          setTranslatedText(result);
        }
      } catch (error) {
        console.error("Translator setup failed", error);
      }
    }
    setupTranslator();
  }, [nativeLang, learningLang, isSwapped]);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedText(inputText.trim());
    }, 500);
    return () => clearTimeout(timerId);
  }, [inputText]);

  useEffect(() => {
    async function runTranslation() {
      if (!debouncedText) {
        setTranslatedText("");
        return;
      }
      if (!isTranslatorReady) return;

      try {
        const result = await translateText(debouncedText);
        setTranslatedText(result);
      } catch (error) {
        setTranslatedText("Error translating");
      }
    }
    runTranslation();
  }, [debouncedText, isTranslatorReady]);

  const handleSaveWord = () => {
    if (!inputText || !translatedText) return;

    const finalNativeWord = isSwapped ? translatedText : inputText;
    const finalLearningWord = isSwapped ? inputText : translatedText;

    try {
      insertWord(db, finalNativeWord, finalLearningWord);
      setInputText("");
      setTranslatedText("");
    } catch (error) {
      alert("Failed to save word.");
    }
  };

  const currentSourceLabel = isSwapped ? learningLang : nativeLang;
  const currentTargetLabel = isSwapped ? nativeLang : learningLang;

  return (
    <ScreenContainer useKeyboard calculateOffset>
      <View style={{ flex: 1 }}>
        <Input
          placeholder="Hello"
          placeholderTextColor={colors.subtext}
          value={inputText}
          onChangeText={setInputText}
          autoFocus
        />

        <View style={styles.translationWrapper}>
          {!isTranslatorReady ? (
            <ActivityIndicator color={colors.accent} size="large" />
          ) : (
            <Input
              value={translatedText}
              onChangeText={setTranslatedText}
              placeholder={t("translation_placeholder")}
              placeholderTextColor={colors.subtext}
              multiline
            />
          )}
        </View>

        <View style={styles.bottomSection}>
          <View style={styles.saveBtn}>
            <Button
              label={t("save_word")}
              variant="primary"
              size="md"
              leftIcon="check_circle"
              onPress={handleSaveWord}
              disabled={!inputText || !translatedText}
            />
          </View>
          <View style={[styles.languageBar, { backgroundColor: colors.surface }]}>
            <StyledText size="lg" style={[styles.langItem, { backgroundColor: colors.background }]}>
              {currentSourceLabel.charAt(0).toUpperCase() + currentSourceLabel.slice(1)}
            </StyledText>

            <Button variant="ghost" size="md" onPress={() => setIsSwapped(!isSwapped)} leftIcon="swap_horiz" />

            <StyledText size="lg" style={[styles.langItem, { backgroundColor: colors.background }]}>
              {currentTargetLabel.charAt(0).toUpperCase() + currentTargetLabel.slice(1)}
            </StyledText>
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  translationWrapper: { flex: 1 },
  bottomSection: { justifyContent: "flex-end", gap: 20 },
  saveBtn: { alignSelf: "flex-end" },
  languageBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  langItem: {
    flex: 1,
    textAlign: "center",
    fontWeight: "bold",
    paddingVertical: 6,
    borderRadius: 12,
  },
});
