import React, { useState } from "react";
import { View, StyleSheet, Switch, Pressable } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useSettings } from "../context/settings-context";

import ScreenContainer from "../components/ui/screen-container";
import StyledText from "../components/ui/styled-text";
import RadioButton from "../components/ui/radio-button";
import Container from "../components/ui/container";
import Button from "../components/ui/button";
import Badge from "../components/ui/badge";
import Divider from "../components/ui/divider";
import Icon from "../components/ui/icon";
import { useTranslation } from "react-i18next";

export default function SettingsScreen() {
  const {
    typography, updateTypography,
    theme, updateTheme,
    remindersEnabled, updateReminders,
    reminderTimes, updateReminderTimes,
    colors,
    appLanguage, updateLanguage
  } = useSettings();
  const { t } = useTranslation();

  const [showPicker, setShowPicker] = useState(false);
  const [pickerDate, setPickerDate] = useState(new Date());

  const handleTimeChange = (event, selectedDate) => {
    setShowPicker(false);
    if (selectedDate) {
      setPickerDate(selectedDate);
      let hours = selectedDate.getHours();
      const minutes = selectedDate.getMinutes();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12;
      const hoursStr = hours < 10 ? '0' + hours : hours;
      const minutesStr = minutes < 10 ? '0' + minutes : minutes;
      const timeString = `${hoursStr}:${minutesStr} ${ampm}`;

      if (!reminderTimes.includes(timeString)) {
        updateReminderTimes([...reminderTimes, timeString]);
      }
    }
  };

  const removeTime = (index) => {
    const updated = reminderTimes.filter((_, i) => i !== index);
    updateReminderTimes(updated);
  };

  return (
    <ScreenContainer scrollable disablePadding={false}>
      <Container items="stretch">
        <View style={styles.cardHeader}>
          <Icon name="format_size" size={5.5} color={colors.accent} />
          <StyledText size="lg">{t('typography')}</StyledText>
        </View>
        <StyledText size="sm" color="subtext">
          {t('typography_desc')}
        </StyledText>
        <RadioButton
          options={[
            { value: "Small", label: t('small') },
            { value: "Medium", label: t('medium') },
            { value: "Big", label: t('big') },
          ]}
          value={typography}
          onChange={updateTypography}
          variant="outline"
        />
      </Container>

      {/* 2. Visual Style Card */}
      <Container items="stretch">
        <View style={styles.cardHeader}>
          <Icon name="palette" size={5.5} color={colors.accent} />
          <StyledText size="lg">{t('visual_style')}</StyledText>
        </View>
        <RadioButton
          options={[
            { value: "System", label: t('system'), icon: "settings" },
            { value: "Dark", label: t('dark'), icon: "mode_night" },
            { value: "Light", label: t('light'), icon: "mode_light" },
          ]}
          value={theme}
          onChange={updateTheme}
          variant="outline"
        />
      </Container>

      {/* 3. Language Selector Card */}
      {/* <Container items="stretch">
        <View style={styles.cardHeader}>
          <Icon name="language" size={5.5} color={colors.accent} />
          <StyledText size="xl">{t('app_language')}</StyledText>
        </View>
        <StyledText size="sm" color="subtext">
          {t('select_language')}
        </StyledText>
        <RadioButton
          options={[
            { value: "en", label: "English" },
            { value: "fr", label: "Français" },
            { value: "ka", label: "ქართული" },
          ]}
          value={appLanguage}
          onChange={updateLanguage}
          variant="secondary"
        />
      </Container> */}

      {/* 4. Daily Reminders Card */}
      <Container items="stretch">
        <View style={styles.cardHeaderRow}>
          <View style={styles.cardHeader}>
            <Icon name="notifications_active" size={5.5} color={colors.success} />
            <StyledText size="lg">{t('daily_reminders')}</StyledText>
          </View>
          <Switch
            value={remindersEnabled}
            onValueChange={updateReminders}
            trackColor={{ false: colors.border, true: colors.accentFaded }}
            thumbColor={remindersEnabled ? colors.accent : colors.subtext}
          />
        </View>
        <StyledText size="sm" color="subtext">
          {t('reminders_desc')}
        </StyledText>

        <Divider />

        {/* Time Pills */}
        <View style={styles.timeGrid}>
          {reminderTimes.map((time, index) => (
            <Pressable key={index} style={{ opacity: remindersEnabled ? 1 : 0.5 }} onPress={() => remindersEnabled && removeTime(index)}>
              <Badge
                label={`${time}  ×`}
                variant="surface"
                style={{
                  backgroundColor: colors.background,
                }}
              />
            </Pressable>
          ))}

          <View style={{ opacity: remindersEnabled ? 1 : 0.5 }}>
            <Button leftIcon="plus" size="sm" variant="secondary" disabled={!remindersEnabled} onPress={() => remindersEnabled && setShowPicker(true)} />
          </View>
        </View>

        {showPicker && (
          <DateTimePicker
            testID="dateTimePicker"
            value={pickerDate}
            mode="time"
            is24Hour={false}
            display="default"
            onChange={handleTimeChange}
          />
        )}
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
