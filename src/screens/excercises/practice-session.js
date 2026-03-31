import { useState, useEffect } from "react";
import { View, StyleSheet, ActivityIndicator, Alert, BackHandler } from "react-native";
import { useSQLiteContext } from "expo-sqlite";
import { useSettings } from "../../context/settings-context";

import { getPracticeWords } from "../../db/queries";
import ExerciseHeader from "../../components/layout/exercise-header";
import MatchPairsGame from "./match-pairs-game";
import SelectMeaningGame from "./select-meaning-game";
import TypingGame from "./typing-game";
import PerformanceReport from "./performance-report";
import ScreenContainer from "../../components/ui/screen-container";

export default function PracticeSession({ navigation }) {
  const db = useSQLiteContext();
  const { colors } = useSettings();

  const [phase, setPhase] = useState("match");
  const [words, setWords] = useState([]);
  const [progress, setProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", (e) => {
      // If the session is over (report phase), just let them leave
      if (phase === "report") return;

      // Prevent default behavior of leaving the screen
      e.preventDefault();

      // Prompt the user
      Alert.alert("Discard practice?", "Are you sure you want to quit? Your current progress will be lost.", [
        { text: "Keep Practicing", style: "cancel", onPress: () => {} },
        {
          text: "Quit",
          style: "destructive",
          // e.data.action is the original navigation action (like goBack)
          onPress: () => navigation.dispatch(e.data.action),
        },
      ]);
    });

    return unsubscribe;
  }, [navigation, phase]); // Re-run when phase changes
  useEffect(() => {
    const fetched = getPracticeWords(db, 20);
    if (fetched.length === 0) {
      alert("You need to add some words before you can practice!");
      navigation.goBack();
      return;
    }
    setWords(fetched);
    setIsLoading(false);
  }, [db, navigation]);

  const handlePhaseComplete = () => {
    if (phase === "match") {
      setPhase("select");
      setProgress(0);
    } else if (phase === "select") {
      setPhase("type");
      setProgress(0);
    } else {
      setPhase("report");
    }
  };

  const handleQuit = () => {
    navigation.goBack();
  };

  const goals = { match: 20, select: 10, type: 10 };
  const currentGoal = goals[phase] || 0;

  if (isLoading) {
    return (
      <ScreenContainer disablePadding={false}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer useKeyboard={true} disablePadding={true}>
      {phase !== "report" && <ExerciseHeader current={progress} total={currentGoal} onQuit={handleQuit} />}

      <View style={styles.gameArea}>
        {phase === "match" && (
          <MatchPairsGame
            allWords={words}
            onMatchFound={(newTotal) => setProgress(newTotal)}
            onPhaseComplete={handlePhaseComplete}
          />
        )}
        {phase === "select" && (
          <SelectMeaningGame
            allWords={words}
            onCorrect={(newTotal) => setProgress(newTotal)}
            onPhaseComplete={handlePhaseComplete}
          />
        )}
        {phase === "type" && (
          <TypingGame
            allWords={words}
            onCorrect={(newTotal) => setProgress(newTotal)}
            onPhaseComplete={handlePhaseComplete}
          />
        )}
        {phase === "report" && <PerformanceReport sessionWords={words} onFinish={() => navigation.goBack()} />}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  gameArea: { flex: 1, paddingHorizontal: 24 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
});
