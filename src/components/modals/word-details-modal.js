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

    return (
        <Modal
            visible={visible}
            onClose={handleClose}
        >
            <View style={{ alignItems: 'center', marginBottom: 20 }}>
                <Icon name="open_book" size={8} color={colors.accent} style={{ marginBottom: 10 }} />
                <StyledText variant="xl" style={{ fontWeight: 'bold' }}>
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

                            <View style={styles.iconRow}>
                                <Icon name="swap_vert" size={5} color={colors.subtext} />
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
                            
                            <Container backgroundColor={colors.surface} padding={20} shadowLevel="low">
                                <StyledText variant="3xl" style={{ textAlign: 'center', fontWeight: 'bold', marginBottom: 5 }}>
                                    {word.target_word}
                                </StyledText>
                                <StyledText variant="md" color="subtext" style={{ textAlign: 'center', marginBottom: 20 }}>
                                    {word.source_word}
                                </StyledText>

                                <View style={styles.progressSection}>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                                        <StyledText variant="caption" color="subtext" style={{ fontWeight: 'bold' }}>
                                            {isMastered ? "MASTERED" : "PRACTICE PROGRESS"}
                                        </StyledText>
                                        <StyledText variant="caption" color={isMastered ? "success" : "accent"} style={{ fontWeight: 'bold' }}>
                                            {word.progress_index}%
                                        </StyledText>
                                    </View>
                                    <ProgressBar 
                                        progress={word.progress_index} 
                                        variant={isMastered ? "success" : "accent"} 
                                        height={8} 
                                    />
                                </View>
                            </Container>

                            <View style={styles.buttonsColumn}>
                                <Button
                                    label="Edit Details"
                                    variant="theme"
                                    size="md"
                                    leftIcon="edit"
                                    onPress={() => setIsEditing(true)}
                                />
                                
                                {isMastered && (
                                    <Button
                                        label="Reset Progress"
                                        variant="secondary"
                                        size="md"
                                        leftIcon="replay"
                                        onPress={() => onReset(word.id)}
                                    />
                                )}

                                <Button
                                    label="Delete Word"
                                    variant="secondary"
                                    size="md"
                                    leftIcon="delete"
                                    onPress={() => onDelete(word.id)}
                                />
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
        fontWeight: 'bold',
        paddingVertical: 10,
    },
    iconRow: {
        alignItems: 'center',
        marginVertical: -10,
        zIndex: -1,
    },
    actionRow: {
        flexDirection: 'row',
        gap: 15,
        marginTop: 20,
    }
});
