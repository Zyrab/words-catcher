import { View, StyleSheet, ActivityIndicator } from "react-native";
import { useTranslation } from "react-i18next";
import { useSQLiteContext } from "expo-sqlite";
import { useSettings } from "../../context/settings-context";
import { useState, useEffect } from "react";

import { getPracticeWords } from "../../db/queries";
import ExerciseHeader from "../../components/layout/exercise-header";
import MatchPairsGame from "./match-pairs-game";
import SelectMeaningGame from "./select-meaning-game";
import TypingGame from "./typing-game";
import PerformanceReport from "./performance-report";
import ScreenContainer from "../../components/ui/screen-container";
import ConfirmationModal from "../../components/modals/confirmation-modal";

export default function PracticeSession({ navigation }) {
  const { t } = useTranslation();
  const db = useSQLiteContext();
  const { colors } = useSettings();

  const [phase, setPhase] = useState("match");
  const [words, setWords] = useState([]);
  const [progress, setProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const [isExitModalVisible, setIsExitModalVisible] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);

  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", (e) => {
      // 1. Let them leave if the game hasn't started or is already finished
      if (isLoading || words.length === 0 || phase === "report") {
        return;
      }

      // 2. Prevent default behavior
      e.preventDefault();

      // 3. Show modal and save the action (e.g., hardware back button, swipe, or header back)
      setPendingAction(e.data.action);
      setIsExitModalVisible(true);
    });

    return unsubscribe;
  }, [navigation, phase, isLoading, words.length]); // Updated dependencies

  useEffect(() => {
    const fetched = getPracticeWords(db, 20);
    if (fetched.length === 0) {
      alert(t('add_words_first_alert'));
      // Now this goBack() will safely bypass the listener!
      navigation.goBack();
      return;
    }
    setWords(fetched);
    setIsLoading(false);
  }, [db]); // Removed navigation from dependencies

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
    // This will trigger the beforeRemove listener above
    navigation.goBack();
  };

  const handleConfirmExit = () => {
    setIsExitModalVisible(false);
    if (pendingAction) {
      navigation.dispatch(pendingAction);
    }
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

      <ConfirmationModal
        visible={isExitModalVisible}
        onClose={() => setIsExitModalVisible(false)}
        onConfirm={handleConfirmExit}
        title={t('discard_practice_title')}
        message={t('discard_practice_message')}
        confirmLabel={t('quit_btn')}
        cancelLabel={t('keep_practicing_btn')}
        icon="logout"
        confirmVariant="error"
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  gameArea: { flex: 1, paddingHorizontal: 24 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
});
