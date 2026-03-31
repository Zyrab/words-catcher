import React, { useState, useCallback } from "react";
import { View, StyleSheet, FlatList, Pressable } from "react-native";
import { useSQLiteContext } from "expo-sqlite";
import { useFocusEffect } from "@react-navigation/native";

import {
  getLearningWords,
  getMasteredWords,
  getDashboardStats,
  deleteWord,
  resetWordProgress,
  editWord,
} from "../db/queries";
import { useSettings } from "../context/settings-context";
import WordDetailsModal from "../components/modals/word-details-modal";

import ScreenContainer from "../components/ui/screen-container";
import StyledText from "../components/ui/styled-text";
import Container from "../components/ui/container";
import RadioButton from "../components/ui/radio-button";
import ProgressBar from "../components/ui/progress-bar";
import Icon from "../components/ui/icon";
import Button from "../components/ui/button";

export default function WordsScreen({ navigation }) {
  const db = useSQLiteContext();
  const { colors } = useSettings();

  const [activeTab, setActiveTab] = useState("Learning");
  const [words, setWords] = useState([]);
  const [stats, setStats] = useState({ learning: 0, learned: 0 });

  const [selectedWord, setSelectedWord] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const dashboard = getDashboardStats(db);
      setStats(dashboard);
      loadWords(activeTab);
    }, [db, activeTab]),
  );

  const loadWords = (tab) => {
    const data = tab === "Learning" ? getLearningWords(db, 30, 0) : getMasteredWords(db, 30, 0);
    setWords(data);
  };

  const handleEditWord = (id, source, target) => {
    editWord(db, id, source, target);
    setIsModalVisible(false);
    setTimeout(() => loadWords(activeTab), 300);
  };

  const handleDeleteWord = (id) => {
    deleteWord(db, id);
    setIsModalVisible(false);
    setTimeout(() => {
      const dashboard = getDashboardStats(db);
      setStats(dashboard);
      loadWords(activeTab);
    }, 300);
  };

  const handleResetProgress = (id) => {
    resetWordProgress(db, id);
    setIsModalVisible(false);
    setTimeout(() => {
      const dashboard = getDashboardStats(db);
      setStats(dashboard);
      loadWords(activeTab);
    }, 300);
  };

  const openWordDetails = (word) => {
    setSelectedWord(word);
    setIsModalVisible(true);
  };

  const renderWordCard = ({ item }) => (
    <Pressable onPress={() => openWordDetails(item)}>
      <Container
        padding={0}
        gap={4}
        style={[styles.wordCard, { borderLeftColor: activeTab === "Learned" ? colors.success : colors.accent }]}
      >
        <View style={styles.cardHeader}>
          <View style={{ flex: 1, gap: 4 }}>
            <StyledText size="xl">{item.target_word}</StyledText>
            <StyledText size="xs" color="subtext">
              {item.source_word}
            </StyledText>
          </View>

          {activeTab === "Learned" && <Icon name="check_circle" size={6} color={colors.success} />}
        </View>

        {activeTab === "Learning" && <ProgressBar progress={item.progress_index} variant="accent" height={6} />}
      </Container>
    </Pressable>
  );

  return (
    <ScreenContainer disablePadding={false}>
      {/* Header Section */}
      <View style={styles.header}>
        <Container>
          <StyledText size="md" color="subtext" style={{ fontWeight: "bold" }}>
            MASTERY PROGRESS
          </StyledText>
          <StyledText size="xl" color="accent">
            {stats.learned + stats.learning} Words
          </StyledText>
          <ProgressBar
            progress={
              stats.learned + stats.learning === 0
                ? 0
                : Math.round((stats.learned / (stats.learned + stats.learning)) * 100)
            }
            variant="success"
            height={8}
            showPercent={false}
          />
        </Container>
      </View>

      <RadioButton
        options={[
          { icon: "open_book", color: "accent", label: "Learning" },
          { icon: "task_alt", color: "success", label: "Learned" },
        ]}
        value={activeTab}
        onChange={setActiveTab}
        variant="primary"
      />

      {/* Word List */}
      <FlatList
        data={words}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderWordCard}
        ItemSeparatorComponent={() => <View style={{ height: 15 }} />}
        contentContainerStyle={styles.listPadding}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <StyledText size="md" color="subtext" style={{ textAlign: "center" }}>
            No words here yet!
          </StyledText>
        }
      />

      <View style={styles.fabWrapper}>
        <Button variant="primary" size="md" leftIcon="plus" onPress={() => navigation.navigate("AddWord")} />
      </View>

      <WordDetailsModal
        word={selectedWord}
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        onEdit={handleEditWord}
        onDelete={handleDeleteWord}
        onReset={handleResetProgress}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  masteryBadge: {
    padding: 15,
  },
  listPadding: {
    paddingBottom: 100,
  },
  wordCard: {
    borderLeftWidth: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 10,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },

  fabWrapper: {
    position: "absolute",
    bottom: 30,
    right: 20,
    zIndex: 10,
  },
});
