import React from "react";
import { View, StyleSheet, Switch } from "react-native";
import { useSettings } from "../context/settings-context";

import ScreenContainer from '../components/ui/screen-container';
import StyledText from '../components/ui/styled-text';
import RadioButton from '../components/ui/radio-button';
import Container from '../components/ui/container';
import Button from '../components/ui/button';
import Badge from '../components/ui/badge';
import Divider from '../components/ui/divider';
import Icon from "../components/ui/icon";

export default function SettingsScreen() {
  const {
    typography, updateTypography,
    theme, updateTheme,
    remindersEnabled, updateReminders,
    colors
  } = useSettings();

  const reminderTimes = ['08:00 AM', '12:30 PM', '06:00 PM'];

  return (
    <ScreenContainer scrollable disablePadding={false}>
      <View style={styles.header}>
        <StyledText variant="3xl" >Settings</StyledText>
        <StyledText variant="md" color="subtext" >
          Refine your reading and learning experience.
        </StyledText>
      </View>

      {/* 1. Typography Card */}
      <Container items="stretch" >
        <View style={styles.cardHeader}>
          <Icon name="format_size" size={7} color={colors.accent} />
          <StyledText variant="xl">Typography</StyledText>
        </View>
        <StyledText variant="sm" color="subtext" >
          Choose a scale that feels right for your eyes.
        </StyledText>
        <RadioButton
          options={["Small", "Medium", "Big"]}
          value={typography}
          onChange={updateTypography}
          variant="secondary"
        />
      </Container>

      {/* 2. Visual Style Card */}
      <Container items="stretch">
        <View style={styles.cardHeader}>
          <Icon name="palette" size={7} color={colors.accent} />
          <StyledText variant="xl">Visual Style</StyledText>
        </View>
        <RadioButton
          options={["System", "Dark", "Light"]}
          value={theme}
          onChange={updateTheme}
          variant="secondary"
        />
      </Container>

      {/* 3. Daily Reminders Card */}
      <Container items="stretch" >
        <View style={styles.cardHeaderRow}>
          <View style={styles.cardHeader}>
            <Icon name="notifications_active" size={7} color={colors.success} />
            <StyledText variant="xl">Daily Reminders</StyledText>
          </View>
          <Switch
            value={remindersEnabled}
            onValueChange={updateReminders}
            trackColor={{ false: colors.border, true: colors.accentFaded }}
            thumbColor={remindersEnabled ? colors.accent : colors.subtext}
          />
        </View>
        <StyledText variant="sm" color="subtext" >
          Stay persistent with your progress
        </StyledText>

        <Divider />

        {/* Time Pills */}
        <View style={styles.timeGrid}>
          {reminderTimes.map((time, index) => (
            <View key={index} style={{ opacity: remindersEnabled ? 1 : 0.5 }}>
              <Badge
                label={time}
                variant="surface"
                style={{
                  backgroundColor: colors.background,
                }}
              />
            </View>
          ))}

          <View style={{ opacity: remindersEnabled ? 1 : 0.5 }}>
            <Button
              leftIcon="plus"
              size="sm"
              variant="secondary"
              disabled={!remindersEnabled}
            />
          </View>
        </View>
      </Container>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  timeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 10,
  },
});
