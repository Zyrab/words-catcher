import React, { useState } from "react";
import { View, TextInput, StyleSheet, Pressable, KeyboardAvoidingView, Platform } from "react-native";
import { useSettings } from "../../context/settings-context";
import { useTranslation } from "react-i18next";

import StyledText from "../../components/ui/styled-text";
import Button from "../../components/ui/button";
import Icon from "../../components/ui/icon";
import Container from "../../components/ui/container";

export default function TypingGame({ allWords, onCorrect, onPhaseComplete }) {
  const { t } = useTranslation();
  const { colors } = useSettings();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [isCorrect, setIsCorrect] = useState(null);
  const [isLocked, setIsLocked] = useState(false);

  const currentWord = allWords[currentIndex % allWords.length];

  if (!currentWord) return null;

  const target = currentWord.target_word.trim();

  const handleHint = () => {
    let i = 0;
    while (i < userInput.length && i < target.length && userInput[i].toLowerCase() === target[i].toLowerCase()) {
      i++;
    }
    if (i < target.length) {
      setUserInput(target.substring(0, i + 1));
    }
  };

  const handleCheck = () => {
    if (isLocked || !userInput) return;
    setIsLocked(true);

    const userWasRight = userInput.trim().toLowerCase() === target.toLowerCase();
    setIsCorrect(userWasRight);

    if (userWasRight) {
      onCorrect(currentIndex + 1);
      setTimeout(() => {
        if (currentIndex + 1 >= 10) {
          onPhaseComplete();
        } else {
          nextWord();
        }
      }, 1000);
    } else {
      setTimeout(() => {
        setIsCorrect(null);
        setIsLocked(false);
      }, 1500);
    }
  };

  const nextWord = () => {
    setCurrentIndex((prev) => prev + 1);
    setUserInput("");
    setIsCorrect(null);
    setIsLocked(false);
  };
  const handleTextChange = (text) => {
    if (isLocked) return;
    setUserInput(text);
  };
  const isTypingWrong = userInput.length > 0 && !target.toLowerCase().startsWith(userInput.toLowerCase());
  const inputActiveColor = isCorrect === true ? colors.success : isTypingWrong ? colors.error : colors.accentFaded;

  return (
    <View style={styles.container}>
      <View style={{ flex: 1, gap: 70 }}>
        <Container items="start" padding={20} gap={50} backgroundColor="transparent">
          <StyledText size="md">{t('translate_title')}</StyledText>

          <StyledText size="4xl" align="center" color="accent">{currentWord.source_word}</StyledText>
        </Container>
        <View style={[styles.inputWrapper, { borderBottomColor: inputActiveColor, borderBottomWidth: 2 }]}>
          <TextInput
            style={[styles.input, { color: colors.text }]}
            placeholder={t('type_translation_placeholder')}
            placeholderTextColor={colors.subtext}
            value={userInput}
            onChangeText={handleTextChange}
            autoFocus
            autoCorrect={false}
          />

          <Pressable style={[styles.hintButton, { backgroundColor: colors.surface }]} onPress={handleHint}>
            <Icon name="lightbulb" size={6} color={colors.accent} />
          </Pressable>
        </View>

        {isCorrect === false && (
          <StyledText size="md" color="error" style={{ textAlign: "center", marginTop: 15, fontWeight: "bold" }}>
            {t('keep_trying_text')}
          </StyledText>
        )}
      </View>

      <Button
        label={t('check_answer_btn')}
        variant="primary"
        size="lg"
        rightIcon="arrow_right"
        onPress={handleCheck}
        disabled={!userInput || isLocked}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingVertical: 10 },
  current_word: { textAlign: "center" },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    paddingBottom: 5,
  },
  input: {
    flex: 1,
    fontSize: 26,
    paddingVertical: 10,
  },
  hintButton: {
    padding: 10,
    borderRadius: 12,
    marginLeft: 10,
    elevation: 2,
  },
});
