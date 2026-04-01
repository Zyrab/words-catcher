import React, { useState, useEffect, useCallback, memo, useRef } from "react";
import { View, StyleSheet, Pressable, Animated } from "react-native";
import { useSettings } from "../../context/settings-context";
import { useTranslation } from "react-i18next";

import StyledText from "../../components/ui/styled-text";
import Container from "../../components/ui/container";

const Card = memo(({ word, side, state, onPress }) => {
  const { colors } = useSettings();
  const isFaded = state.faded;
  const isSuccess = state.success;
  const isError = state.error;
  const isSelected = state.selected;

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  }, [word.id]);

  let bgColor = colors.surface;
  let borderColor = colors.border;

  if (isFaded) {
    bgColor = "transparent";
    borderColor = "transparent";
  } else if (isSuccess) {
    bgColor = colors.successFaded;
    borderColor = colors.success;
  } else if (isError) {
    bgColor = colors.errorFaded;
    borderColor = colors.error;
  } else if (isSelected) {
    bgColor = colors.accentOpac;
    borderColor = colors.accentFaded;
  }

  return (
    <Animated.View style={{ opacity: fadeAnim, width: "100%", marginBottom: 10 }}>
      <Pressable onPress={onPress} disabled={isFaded}>
        <Container
          padding={15}
          backgroundColor={bgColor}
          border={"big"}
          style={{
            borderColor: borderColor,
            opacity: isFaded ? 0.3 : 1,
            height: 70,
            justifyContent: "center",
          }}
        >
          <StyledText size="md" color={isFaded ? "subtext" : "text"}>
            {side === "src" ? word.source_word : word.target_word}
          </StyledText>
        </Container>
      </Pressable>
    </Animated.View>
  );
});

export default function MatchPairsGame({ allWords, onMatchFound, onPhaseComplete }) {
  const { t } = useTranslation();
  const poolRef = useRef([]);
  const recycledRef = useRef([]);
  const matchedCountRef = useRef(0);
  const placedCountRef = useRef(0);

  const [leftCol, setLeftCol] = useState([]);
  const [rightCol, setRightCol] = useState([]);

  const [selected, setSelected] = useState({ left: null, right: null });
  const [matchedIds, setMatchedIds] = useState(new Set());
  const [matchedBatch, setMatchedBatch] = useState([]);
  const [feedback, setFeedback] = useState({});

  useEffect(() => {
    const shuffled = shuffle([...allWords]);
    const initial = shuffled.slice(0, 6);

    poolRef.current = shuffled.slice(6);
    recycledRef.current = [];
    matchedCountRef.current = 0;
    placedCountRef.current = initial.length;

    setLeftCol(shuffle([...initial]));
    setRightCol(shuffle([...initial]));
  }, [allWords]);

  const handleBatchReplace = useCallback((idsToSwap) => {
    const actuallyReplaced = [];

    setLeftCol((prevLeft) => {
      let newLeft = [...prevLeft];
      setRightCol((prevRight) => {
        let newRight = [...prevRight];

        idsToSwap.forEach((matchedId) => {
          if (placedCountRef.current >= 20) return;

          let nextWord;
          if (poolRef.current.length > 0) {
            nextWord = poolRef.current.shift();
          } else {
            poolRef.current = shuffle([...recycledRef.current]);
            recycledRef.current = [];
            nextWord = poolRef.current.shift();
          }

          if (nextWord) {
            placedCountRef.current += 1;
            actuallyReplaced.push(matchedId);

            const lIdx = newLeft.findIndex((w) => w.id === matchedId);
            if (lIdx !== -1) newLeft[lIdx] = nextWord;

            const rIdx = newRight.findIndex((w) => w.id === matchedId);
            if (rIdx !== -1) newRight[rIdx] = nextWord;
          }
        });
        return newRight;
      });
      return newLeft;
    });

    setMatchedIds((prev) => {
      const next = new Set(prev);
      actuallyReplaced.forEach((id) => next.delete(id));
      return next;
    });
  }, []);

  useEffect(() => {
    if (matchedBatch.length >= 2) {
      const idsToSwap = [...matchedBatch];
      setMatchedBatch([]);

      setTimeout(() => {
        handleBatchReplace(idsToSwap);
      }, 400);
    }
  }, [matchedBatch, handleBatchReplace]);

  const handlePress = useCallback(
    (word, side) => {
      if (matchedIds.has(word.id)) return;
      if (side === "src" && selected.left?.id === word.id) return;
      if (side === "trg" && selected.right?.id === word.id) return;

      const nextLeft = side === "src" ? word : selected.left;
      const nextRight = side === "trg" ? word : selected.right;

      if (nextLeft && nextRight) {
        // Clear selected immediately since we're resolving the match
        setSelected({ left: null, right: null });

        const isMatch = nextLeft.id === nextRight.id;
        const leftKey = `src-${nextLeft.id}`;
        const rightKey = `trg-${nextRight.id}`;

        setFeedback((f) => ({
          ...f,
          [leftKey]: isMatch ? "success" : "error",
          [rightKey]: isMatch ? "success" : "error",
        }));

        if (isMatch) {
          matchedCountRef.current += 1;
          const newCount = matchedCountRef.current;
          onMatchFound(newCount);

          recycledRef.current.push(nextLeft);

          setTimeout(() => {
            setFeedback((f) => {
              const nf = { ...f };
              delete nf[leftKey];
              delete nf[rightKey];
              return nf;
            });
            setMatchedIds((m) => new Set(m).add(nextLeft.id));

            if (newCount >= 20) {
              onPhaseComplete();
            } else {
              setMatchedBatch((b) => [...b, nextLeft.id]);
            }
          }, 400);
        } else {
          setTimeout(() => {
            setFeedback((f) => {
              const nf = { ...f };
              delete nf[leftKey];
              delete nf[rightKey];
              return nf;
            });
          }, 600);
        }
      } else {
        setSelected({ left: nextLeft, right: nextRight });
      }
    },
    [matchedIds, selected, onMatchFound, onPhaseComplete],
  );

  const getCardState = (word, side) => {
    const isSelected = side === "src" ? selected.left?.id === word.id : selected.right?.id === word.id;
    const uniqueKey = `${side}-${word.id}`;

    return {
      faded: matchedIds.has(word.id),
      selected: isSelected,
      success: feedback[uniqueKey] === "success",
      error: feedback[uniqueKey] === "error",
    };
  };

  return (
    <View style={styles.container}>
      <Container items="start" backgroundColor="transparent">
        <StyledText size="md">{t('match_words_title')}</StyledText>
      </Container>
      <View style={styles.columnsContainer}>
        <View style={styles.column}>
          {leftCol.map((word, idx) => (
            <Card
              key={`src-wrap-${word.id}-${idx}`}
              word={word}
              side="src"
              state={getCardState(word, "src")}
              onPress={() => handlePress(word, "src")}
            />
          ))}
        </View>

        <View style={styles.column}>
          {rightCol.map((word, idx) => (
            <Card
              key={`trg-wrap-${word.id}-${idx}`}
              word={word}
              side="trg"
              state={getCardState(word, "trg")}
              onPress={() => handlePress(word, "trg")}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "space-between", paddingBottom: 100 },
  columnsContainer: { flexDirection: "row", justifyContent: "space-between" },
  column: { width: "48%" },
});
