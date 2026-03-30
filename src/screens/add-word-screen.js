import React, { useState, useEffect } from "react";
import { View, StyleSheet, TextInput, Pressable, ActivityIndicator } from "react-native";
import { useSQLiteContext } from "expo-sqlite";
import { getSettings, insertWord } from "../db/queries";
import { verifyAndDownload, translateText } from "../../modules/words-catcher-translation";
import { useSettings } from "../context/settings-context";

import ScreenContainer from '../components/ui/screen-container';
import StyledText from '../components/ui/styled-text';
import Button from '../components/ui/button';
import Icon from '../components/ui/icon';

export default function AddWordScreen() {
    const db = useSQLiteContext();
    const { colors } = useSettings();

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
        <ScreenContainer scrollable useKeyboard={true} disablePadding={false}>
            {/* Top Input Area */}
            <View style={[styles.inputWrapper, { borderBottomColor: colors.subtext }]}>
                <TextInput
                    style={[styles.textInput, { color: colors.subtext }]}
                    placeholder="Hello"
                    placeholderTextColor={colors.subtext}
                    value={inputText}
                    onChangeText={setInputText}
                    autoFocus
                />
            </View>

            {/* Middle Translation Area */}
            <View style={styles.translationWrapper}>
                {!isTranslatorReady ? (
                    <ActivityIndicator color={colors.accent} size="large" />
                ) : (
                    <StyledText variant="h1" color={colors.text} style={styles.translatedText}>
                        {translatedText || ""}
                    </StyledText>
                )}
            </View>

            {/* Floating Bottom Section */}
            <View style={styles.bottomSection}>
                <View style={styles.saveBtn}>

                    <Button
                        label="Save word"
                        variant="primary"
                        size="md"
                        leftIcon="check_circle"
                        onPress={handleSaveWord}
                        disabled={!inputText || !translatedText}
                    />

                </View>
                {/* Language Toggler Bar */}
                <View style={[styles.languageBar, { backgroundColor: colors.surface }]}>
                    <StyledText variant="md" style={[styles.langItem, { backgroundColor: colors.background }]}>
                        {currentSourceLabel.charAt(0).toUpperCase() + currentSourceLabel.slice(1)}
                    </StyledText>


                    <Button
                        variant="secondary"
                        size="md"
                        onPress={() => setIsSwapped(!isSwapped)}
                        leftIcon="swap_horiz"
                    />

                    <StyledText variant="md" style={[styles.langItem, { backgroundColor: colors.background }]}>
                        {currentTargetLabel.charAt(0).toUpperCase() + currentTargetLabel.slice(1)}
                    </StyledText>
                </View>
            </View>
        </ScreenContainer>
    );
}

const styles = StyleSheet.create({
    inputWrapper: {
        borderBottomWidth: 1,
        marginTop: 40,
        paddingBottom: 10,
    },
    textInput: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    translationWrapper: {
        flex: 1,
        marginTop: 40,
        justifyContent: 'flex-start',
    },
    translatedText: {
        fontSize: 42, // Massive hero text like the screenshot
    },
    bottomSection: {
        flex: 1,
        gap: 20,
        justifyContent: 'flex-end',
        paddingBottom: 80,
    },
    fabWrapper: {
        alignItems: 'flex-end',
        marginBottom: 20,
    },
    saveBtn: {
        alignSelf: 'flex-end',
    },
    languageBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
        paddingHorizontal: 16,
    },
    langItem: {
        flex: 1,
        textAlign: 'center',
        fontWeight: 'bold',
        paddingVertical: 6,
        borderRadius: 12,


    },
});
