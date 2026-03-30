import React, { useState } from "react";
import { View, TextInput, StyleSheet, Pressable, KeyboardAvoidingView, Platform } from "react-native";
import { useSettings } from "../../context/settings-context";

import StyledText from "../../components/ui/styled-text";
import Button from "../../components/ui/button";
import Icon from "../../components/ui/icon";

export default function TypingGame({ allWords, onCorrect, onPhaseComplete }) {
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

    const isTypingWrong = userInput.length > 0 && !target.toLowerCase().startsWith(userInput.toLowerCase());
    const inputActiveColor = isCorrect === true ? colors.success : isTypingWrong ? colors.error : colors.accent;

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            keyboardVerticalOffset={100}
        >
            <View style={{ flex: 1 }}>
                <StyledText variant="xl" style={{ marginBottom: 60, fontWeight: "bold" }}>Translate</StyledText>

                <View style={styles.wordDisplay}>
                    <StyledText variant="4xl" style={{ fontWeight: '900', textAlign: 'center' }}>
                        {currentWord.source_word}
                    </StyledText>
                </View>

                {/* Input Area */}
                <View style={[styles.inputWrapper, { borderBottomColor: inputActiveColor, borderBottomWidth: 2 }]}>
                    <TextInput
                        style={[styles.input, { color: colors.text }]}
                        placeholder="Type the translation..."
                        placeholderTextColor={colors.subtext}
                        value={userInput}
                        onChangeText={setUserInput}
                        autoFocus
                        autoCorrect={false}
                        editable={!isLocked}
                    />

                    <Pressable style={[styles.hintButton, { backgroundColor: colors.surface }]} onPress={handleHint}>
                        <Icon name="lightbulb" size={6} color={colors.accent} />
                    </Pressable>
                </View>

                {isCorrect === false && (
                    <StyledText variant="md" color="error" style={{ textAlign: "center", marginTop: 15, fontWeight: "bold" }}>
                        Keep trying!
                    </StyledText>
                )}
            </View>

            <View style={styles.footer}>
                <Button
                    label="Check Answer"
                    variant="primary"
                    size="lg"
                    rightIcon="arrow_forward"
                    onPress={handleCheck}
                    disabled={!userInput || isLocked}
                />
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, paddingVertical: 10 },
    wordDisplay: { alignItems: "center", marginBottom: 40 },
    inputWrapper: {
        flexDirection: "row",
        alignItems: "center",
        paddingBottom: 5,
    },
    input: {
        flex: 1,
        fontSize: 24,
        fontWeight: "bold",
        paddingVertical: 10,
    },
    hintButton: {
        padding: 10,
        borderRadius: 12,
        marginLeft: 10,
        elevation: 2,
    },
    footer: {
        marginBottom: 20,
    }
});
