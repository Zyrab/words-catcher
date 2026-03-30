import React, { useEffect, useState } from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { useSQLiteContext } from "expo-sqlite";
import { updateWordProgress } from "../../db/queries";
import { useSettings } from "../../context/settings-context";

import StyledText from "../../components/ui/styled-text";
import Button from "../../components/ui/button";
import Container from "../../components/ui/container";
import ProgressBar from "../../components/ui/progress-bar";
import Icon from "../../components/ui/icon";

export default function PerformanceReport({ sessionWords, onFinish }) {
    const db = useSQLiteContext();
    const { colors } = useSettings();
    const [masteredWords, setMasteredWords] = useState([]);

    useEffect(() => {
        const wordsThatHitMastery = [];
        sessionWords.forEach((word) => {
            const newProgress = word.progress_index + 20;
            updateWordProgress(db, word.id, 20);

            if (newProgress >= 100 && word.status !== "mastered") {
                wordsThatHitMastery.push(word);
            }
        });
        setMasteredWords(wordsThatHitMastery);
    }, [db, sessionWords]);

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                
                {/* SUCCESS HEADER */}
                <View style={styles.header}>
                    <StyledText variant="3xl" style={{ textAlign: "center", marginBottom: 5 }}>Session Complete!</StyledText>
                    <StyledText variant="md" color="subtext" style={{ textAlign: "center" }}>
                        You practiced {sessionWords.length} words today.
                    </StyledText>
                </View>

                {/* MASTERY SECTION */}
                {masteredWords.length > 0 ? (
                    <Container items="stretch" style={[styles.masteryCard, { borderLeftColor: colors.success }]}>
                        <StyledText variant="xl" color="success" style={{ marginBottom: 15, fontWeight: "bold" }}>🏆 New Masteries!</StyledText>
                        
                        {masteredWords.map((word) => (
                            <View key={word.id} style={styles.masteredRow}>
                                <StyledText variant="xl">{word.source_word}</StyledText>
                                <Icon name="task_alt" size={6} color={colors.success} />
                            </View>
                        ))}
                    </Container>
                ) : (
                    <Container style={{ marginBottom: 25 }}>
                        <StyledText variant="md" color="subtext" style={{ fontStyle: "italic", textAlign: "center" }}>
                            Keep going! Your words are getting closer to Mastery.
                        </StyledText>
                    </Container>
                )}

                {/* RECAP LIST */}
                <StyledText variant="lg" style={{ marginBottom: 15 }}>Words Practiced</StyledText>
                
                {sessionWords.map((word) => (
                    <View key={word.id} style={styles.wordRow}>
                        <StyledText variant="md" style={{ flex: 1 }}>{word.source_word}</StyledText>
                        <ProgressBar 
                            progress={Math.min(word.progress_index + 20, 100)} 
                            variant="accent" 
                            height={8} 
                            style={{ width: 100 }} 
                        />
                    </View>
                ))}
            </ScrollView>

            {/* FINISH BUTTON */}
            <View style={styles.footer}>
                <Button 
                    label="Return Home" 
                    variant="primary" 
                    size="lg" 
                    onPress={onFinish}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { paddingVertical: 25, paddingBottom: 100 },
    header: { alignItems: "center", marginBottom: 30, marginTop: 20 },
    masteryCard: {
        marginBottom: 25,
        borderLeftWidth: 8,
    },
    masteredRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 5 },
    wordRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
    footer: {
        position: "absolute",
        bottom: 30,
        left: 0,
        right: 0,
    }
});
