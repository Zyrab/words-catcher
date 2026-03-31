import React, { useState, useEffect } from "react";
import { View, StyleSheet, TextInput, ScrollView, Platform } from "react-native";
import Modal from "../ui/modal";
import { useSettings } from "../../context/settings-context";

import StyledText from "../ui/styled-text";
import Button from "../ui/button";
import Container from "../ui/container";
import ProgressBar from "../ui/progress-bar";
import Icon from "../ui/icon";

export default function WordDetailsModal({ word, visible, onClose, onDelete, onEdit, onReset }) {
  const { colors } = useSettings();
  const [isEditing, setIsEditing] = useState(false);

  const [sourceWord, setSourceWord] = useState("");
  const [targetWord, setTargetWord] = useState("");

  // Reset local state when a new word is selected
  useEffect(() => {
    if (word) {
      setSourceWord(word.source_word);
      setTargetWord(word.target_word);
      setIsEditing(false);
    }
  }, [word, visible]);

  if (!word) return null;

  const handleSave = () => {
    if (sourceWord.trim() && targetWord.trim()) {
      onEdit(word.id, sourceWord.trim(), targetWord.trim());
      setIsEditing(false);
    }
  };

  const handleClose = () => {
    setIsEditing(false);
    onClose();
  };

  const isMastered = word.status === "mastered";

  const mainButtons = [
    { label: "Delete", size: "md", leftIcon: "delete", onPress: () => onDelete(word.id) },
    { label: "Reset", size: "md", leftIcon: "replay", onPress: () => onReset(word.id) },
    { label: "Edit", size: "md", leftIcon: "edit", onPress: () => setIsEditing(true) },
  ];
  return (
    <Modal visible={visible} onClose={handleClose}>
      <View style={{ alignItems: "center", marginBottom: 20 }}>
        <Icon name="open_book" size={8} color={colors.accent} style={{ marginBottom: 10 }} />
        <StyledText size="xl" style={{ fontWeight: "bold" }}>
          {isEditing ? "Edit Translation" : "Word Details"}
        </StyledText>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      >
        {isEditing ? (
          <View style={styles.editContainer}>
            <View style={[styles.inputWrapper, { borderBottomColor: colors.subtext }]}>
              <TextInput
                style={[styles.input, { color: colors.text }]}
                value={sourceWord}
                onChangeText={setSourceWord}
                placeholder="Original Word"
                placeholderTextColor={colors.subtext}
                autoFocus
              />
            </View>

            <View style={[styles.inputWrapper, { borderBottomColor: colors.subtext }]}>
              <TextInput
                style={[styles.input, { color: colors.text }]}
                value={targetWord}
                onChangeText={setTargetWord}
                placeholder="Translation"
                placeholderTextColor={colors.subtext}
              />
            </View>

            <View style={styles.actionRow}>
              <Button
                label="Cancel"
                variant="secondary"
                size="md"
                style={{ flex: 1 }}
                onPress={() => setIsEditing(false)}
              />
              <Button
                label="Save Changes"
                variant="primary"
                size="md"
                style={{ flex: 1 }}
                disabled={!sourceWord.trim() || !targetWord.trim()}
                onPress={handleSave}
              />
            </View>
          </View>
        ) : (
          <View style={styles.detailsContainer}>
            <Container backgroundColor={colors.surface} padding={20} border="big">
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <StyledText size="2xl">{word.target_word} - </StyledText>
                <StyledText size="xl" color="subtext">
                  {word.source_word}
                </StyledText>
              </View>
              <ProgressBar progress={word.progress_index} variant={isMastered ? "success" : "accent"} height={8} />
              <StyledText size="md" color="subtext">
                {isMastered ? "MASTERED" : "PRACTICE PROGRESS"}
              </StyledText>
            </Container>

            <View style={styles.buttonsColumn}>
              {mainButtons.map((b, i) => {
                if (b.leftIcon === "replay" && !isMastered) return;
                return <Button key={i} {...b} style={{ flexGrow: 1 }} />;
              })}
            </View>
          </View>
        )}
      </ScrollView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  detailsContainer: {
    gap: 20,
  },
  progressSection: {
    marginTop: 10,
  },
  buttonsColumn: {
    flexDirection: "row",
    gap: 12,
  },
  editContainer: {
    gap: 20,
    paddingTop: 10,
  },
  inputWrapper: {
    borderBottomWidth: 2,
    paddingBottom: 5,
  },
  input: {
    fontSize: 24,
    fontWeight: "bold",
    paddingVertical: 10,
  },
  iconRow: {
    alignItems: "center",
    marginVertical: -10,
    zIndex: -1,
  },
  actionRow: {
    flexDirection: "row",
    gap: 15,
    marginTop: 20,
  },
});
