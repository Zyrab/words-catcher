import React, { useState, useEffect } from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { useSettings } from "../../context/settings-context";
import { useTranslation } from "react-i18next";

import StyledText from "../../components/ui/styled-text";
import Container from "../../components/ui/container";

export default function SelectMeaningGame({ allWords, onCorrect, onPhaseComplete }) {
  const { t } = useTranslation();
  const { colors } = useSettings();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [options, setOptions] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    generateQuestion();
  }, [currentIndex]);

  const generateQuestion = () => {
    const correctWord = allWords[currentIndex % allWords.length];
    const distractors = allWords
      .filter((w) => w.id !== correctWord.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    const combined = [correctWord, ...distractors].sort(() => Math.random() - 0.5);
    setOptions(combined);
    setSelectedId(null);
    setIsCorrect(null);
    setIsLocked(false);
  };

  const handleCheck = (choiceId) => {
    if (isLocked) return;
    setIsLocked(true);
    setSelectedId(choiceId);

    const correctId = allWords[currentIndex % allWords.length].id;
    const userWasRight = choiceId === correctId;
    setIsCorrect(userWasRight);

    if (userWasRight) {
      onCorrect(currentIndex + 1);
    }

    setTimeout(() => {
      if (currentIndex + 1 >= 10) {
        onPhaseComplete();
      } else {
        setCurrentIndex((prev) => prev + 1);
      }
    }, 1000);
  };

  const currentWord = allWords[currentIndex % allWords.length];

  if (!currentWord) return null;

  return (
    <View style={styles.container}>
      <Container items="start" padding={20} gap={50} backgroundColor="transparent">
        <StyledText size="md">{t('select_meaning_title')}</StyledText>

        <StyledText align="center" color="accent" size="4xl">{currentWord.source_word}</StyledText>
      </Container>

      <View style={styles.optionsGrid}>
        {options.map((option) => {
          const isThisSelected = selectedId === option.id;
          const isThisCorrect = option.id === currentWord.id;

          let bgColor = colors.surface;
          let borderColor = colors.border;
          let textColor = "text";

          if (isThisSelected) {
            if (isCorrect === true) {
              bgColor = colors.successFaded;
              borderColor = colors.success;
            } else if (isCorrect === false) {
              bgColor = colors.errorFaded;
              borderColor = colors.error;
            } else {
              borderColor = colors.accent;
            }
          } else if (isCorrect === false && isThisCorrect) {
            // Show the correct one if they guessed wrong
            bgColor = colors.successFaded;
            borderColor = colors.success;
          }

          return (
            <Pressable key={option.id} onPress={() => handleCheck(option.id)} style={{ width: "100%" }}>
              <Container
                padding={20}
                backgroundColor={bgColor}
                border={isThisSelected ? "medium" : "small"}
                style={{ borderColor: borderColor }}
              >
                <StyledText size="md" color={textColor}>{option.target_word}</StyledText>
              </Container>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingVertical: 20, gap: 60, justifyContent: "space-between", paddingBottom: 100 },
  optionsGrid: { width: "100%", gap: 15 },
});
