import React from "react";
import { View, Pressable, StyleSheet } from "react-native";
import { useSettings } from "../../context/settings-context";
import Container from "./container";
import StyledText from "./styled-text";
import Icon from "./icon";

export default function WordCard({ item, activeTab, onPress }) {
  const { colors } = useSettings();

  return (
    <Pressable onPress={onPress} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
      <Container
        padding={0}
        gap={4}
        backgroundColor="transparent"
        style={[styles.wordCard, { borderColor: colors.surface }]}
      >
        <View style={{ gap: 4 }}>
          <StyledText size="xl">{item.target_word}</StyledText>
          <StyledText size="md" color="subtext">{item.source_word}</StyledText>
        </View>

        {activeTab === "Learned" && <Icon name="check_circle" size={6} color={colors.success} />}
        {activeTab === "Learning" && <StyledText size="sm" color="subtext">{item.progress_index}%</StyledText>}
      </Container>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wordCard: {
    borderWidth: 2,
    borderRadius: 0,
    paddingHorizontal: 24,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

});
