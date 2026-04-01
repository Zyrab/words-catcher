import React, { useEffect, useState, useRef } from "react";
import { View, StyleSheet } from "react-native";
import { useSQLiteContext } from "expo-sqlite";
import { updateWordProgress, logDailyActivity } from "../../db/queries";
import { SafeAreaView } from "react-native-safe-area-context";

import StyledText from "../../components/ui/styled-text";
import Button from "../../components/ui/button";
import Container from "../../components/ui/container";
import Badge from "../../components/ui/badge";

export default function PerformanceReport({ sessionWords, onFinish }) {
  const db = useSQLiteContext();

  const [masteredWords, setMasteredWords] = useState([]);
  const hasSavedProgress = useRef(false);

  useEffect(() => {
    if (hasSavedProgress.current) return;
    hasSavedProgress.current = true;

    const wordsThatHitMastery = [];
    let newlyMasteredCount = 0;

    sessionWords.forEach((word) => {
      const newProgress = word.progress_index + 20;
      updateWordProgress(db, word.id, 20);

      if (newProgress >= 100 && word.status !== "mastered") {
        wordsThatHitMastery.push(word);
        newlyMasteredCount += 1;
      }
    });
    setMasteredWords(wordsThatHitMastery);
    logDailyActivity(db, sessionWords.length, newlyMasteredCount);
  }, [db, sessionWords]);

  return (
    <SafeAreaView style={styles.container}>
      {/* SUCCESS HEADER */}
      <View style={styles.header}>
        <StyledText size="xl">Session Complete!</StyledText>
        <StyledText size="md" color="subtext">You practiced {sessionWords.length} words today.</StyledText>
      </View>

      {/* MASTERY SECTION */}
      {masteredWords.length > 0 ? (
        <Container items="stretch">
          <StyledText size="lg" > New Masteries! </StyledText>
          <View style={styles.masteredWrap}>
            {masteredWords.map((word) => <Badge key={word.id} label={word.target_word} variant="success" />)}
          </View>

        </Container>
      ) : (
        <Container >
          <StyledText size="md" color="subtext" style={{ fontStyle: "italic" }}>
            Keep going! Your words are getting closer to Mastery.
          </StyledText>
        </Container>
      )}

      <Container items="strech" backgroundColor="transparent" >
        <StyledText size="lg">Words Practiced</StyledText>

        <View style={styles.masteredWrap}>
          {sessionWords.map((word) => <Badge key={word.id} label={word.target_word} variant="surface" />)}
        </View>

      </Container>

      <Button label="Return Home" variant="primary" onPress={onFinish} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: 10, justifyContent: "space-between" },
  scrollContent: { paddingVertical: 25, paddingBottom: 100, gap: 10 },
  header: { alignItems: "center", marginBottom: 30, marginTop: 20 },
  masteredWrap: { flexDirection: "row", flexWrap: "wrap", gap: 10, },
  wordRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },

});
