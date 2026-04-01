import React, { useState } from "react";
import { View, StyleSheet, FlatList, ActivityIndicator } from "react-native";
import { useTranslation } from "react-i18next";

import { useSettings } from "../context/settings-context";
import { useWords } from "../hooks/use-words";

import WordDetailsModal from "../components/modals/word-details-modal";
import WordCard from "../components/ui/word-card";
import ScreenContainer from "../components/ui/screen-container";
import StyledText from "../components/ui/styled-text";
import RadioButton from "../components/ui/radio-button";
import Button from "../components/ui/button";
import Badge from "../components/ui/badge";
import Input from "../components/ui/input";
import Modal from "../components/ui/modal";

const PAGE_SIZE = 20;

export default function WordsScreen({ navigation }) {
  const { t } = useTranslation();
  const { colors } = useSettings();

  const {
    words,
    stats,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    hasMore,
    handleLoadMore,
    handleEditWord,
    handleDeleteWord,
    handleResetProgress,
  } = useWords();

  const [selectedWord, setSelectedWord] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isSearchModalVisible, setIsSearchModalVisible] = useState(false);

  const _handleEdit = (id, source, target) => {
    handleEditWord(id, source, target);
    setIsModalVisible(false);
  };

  const _handleDelete = (id) => {
    handleDeleteWord(id);
    setIsModalVisible(false);
  };

  const _handleReset = (id) => {
    handleResetProgress(id);
    setIsModalVisible(false);
  };

  return (
    <ScreenContainer disablePadding={false}>

      {/* Header Stats */}
      <View style={styles.header}>
        <Badge label={t('active_badge', { count: stats.learning })} variant="error" size="lg" />
        <Badge label={t('total_badge', { count: stats.total })} variant="accent" size="lg" />
        <Badge label={t('mastered_badge', { count: stats.learned })} variant="success" size="lg" />
      </View>



      <RadioButton
        options={[
          { icon: "open_book", color: "accent", label: t('learning_tab'), value: "Learning" },
          { icon: "task_alt", color: "success", label: t('learned_tab'), value: "Learned" },
        ]}
        value={activeTab}
        onChange={setActiveTab}
        variant="primary"
      />
      {/* Filters & Search Button */}
      <View style={styles.filterRow}>
        <View style={{ flex: 1, marginRight: 10 }}>
          <RadioButton
            size="sm"
            options={[
              { label: t('sort_newest') || "Newest", value: "newest" },
              { label: t('sort_az') || "A-Z", value: "alphabetical" },
              ...(activeTab === "Learning"
                ? [{ label: t('sort_practice') || "Needs Practice", value: "progress", color: "error" }]
                : []),
            ]}
            value={sortBy}
            onChange={setSortBy}
            variant="secondary"
          />
        </View>
        <Button
          variant={searchQuery ? "primary" : "secondary"}
          size="sm"
          leftIcon="search"
          onPress={() => setIsSearchModalVisible(true)}
        />
      </View>

      {/* Search Modal */}
      <Modal visible={isSearchModalVisible} onClose={() => setIsSearchModalVisible(false)}>
        <View style={{ marginBottom: 20 }}>
          <StyledText size="xl" style={{ fontWeight: "bold", marginBottom: 15 }}>
            {t('search_words_placeholder') || "Search words..."}
          </StyledText>
          <Input
            placeholder={t('search_words_placeholder') || "Search words..."}
            value={searchQuery}
            onChangeText={setSearchQuery}
            icon="search"
            autoFocus
          />
          <Button
            label="Close"
            variant="primary"
            size="md"
            style={{ marginTop: 20 }}
            onPress={() => setIsSearchModalVisible(false)}
          />
        </View>
      </Modal>
      {/* Word List with Infinite Scroll */}
      <FlatList
        data={words}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <WordCard item={item} activeTab={activeTab} onPress={() => { setSelectedWord(item); setIsModalVisible(true); }} />}
        contentContainerStyle={styles.listPadding}
        style={styles.list}
        showsVerticalScrollIndicator={false}

        // Infinite Scroll Props:
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5} // Triggers when you are halfway through the last items
        ListFooterComponent={hasMore && words.length > 0 ? <ActivityIndicator color={colors.accent} style={{ margin: 20 }} /> : null}

        ListEmptyComponent={
          <StyledText size="md" color="subtext" style={{ textAlign: "center", marginTop: 40 }}>
            {searchQuery ? t('no_search_results') : t('no_words')}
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
        onEdit={_handleEdit}
        onDelete={_handleDelete}
        onReset={_handleReset}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  filterRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 15,
    alignItems: "center",
  },
  list: {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    marginTop: 10,
  },
  listPadding: {
    paddingBottom: 100,
  },
  fabWrapper: {
    position: "absolute",
    bottom: 30,
    right: 20,
    zIndex: 10,
  },
});