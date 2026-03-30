import React from "react";
import { View, StyleSheet } from "react-native";
import { useHomeStats } from "../hooks/use-home-stats";

import ScreenContainer from '../components/ui/screen-container';
import StyledText from '../components/ui/styled-text';
import ProgressBar from '../components/ui/progress-bar';
import Button from '../components/ui/button';
import Container from '../components/ui/container';
import Icon from "../components/ui/icon";

export default function HomeScreen({ navigation }) {
    const { userName, stats, progressPercentage } = useHomeStats();

    return (
        <ScreenContainer scrollable disablePadding={false}>
            <StyledText variant="2xl">
                Hello, {userName || "Learner"}! 👋
            </StyledText>

            <Container padding={30}>
                <Icon name="logo" size={10} />
                <StyledText variant="lg" style={{ textAlign: "center" }}>
                    "A different language is a different vision of life."
                </StyledText>
                <StyledText variant="sm" color={"subtext"}>
                    - FEDERICO FELLINI
                </StyledText>
            </Container>

            {/* 3. The Progress Section */}
            <Container>
                <StyledText variant="lg">Your Progress</StyledText>

                <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                        <StyledText variant="xl" color="accent">{stats.total}</StyledText>
                        <StyledText variant="sm" color="subtext">Total Words</StyledText>
                    </View>
                    <View style={styles.statItem}>
                        <StyledText variant="xl" color="success">{stats.learned}</StyledText>
                        <StyledText variant="sm" color="subtext">Mastered</StyledText>
                    </View>
                </View>

                <ProgressBar progress={progressPercentage} variant="success" height={12} />
                <StyledText variant="sm" color="subtext" style={styles.progressText}>
                    {progressPercentage}% Mastered
                </StyledText>
            </Container>

            <View style={styles.buttonContainer}>
                <Button
                    label="Start Practice"
                    variant="primary"
                    size="md"
                    leftIcon="play_circle"
                    onPress={() => navigation.navigate("Practice")}
                />

                <Button
                    label="Add New Word"
                    variant="secondary"
                    size="md"
                    leftIcon="plus_circle"
                    onPress={() => navigation.navigate("AddWord")}
                />
            </View>
        </ScreenContainer>
    );
}

const styles = StyleSheet.create({


    statsRow: {
        width: "100%",
        flexDirection: "row",
        justifyContent: "space-around",
    },
    statItem: {
        alignItems: "center",
    },
    progressText: {
        textAlign: "center",
        fontWeight: "bold",
    },
    buttonContainer: {
        flex: 1,
        justifyContent: "flex-end",
        gap: 15,
        paddingBottom: 100,
    },
});
