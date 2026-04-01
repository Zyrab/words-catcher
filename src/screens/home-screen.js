import React from "react";
import { View, StyleSheet, TouchableOpacity, Pressable } from "react-native";
import { useHomeStats } from "../hooks/use-home-stats";
import { useTranslation } from "react-i18next";

import ScreenContainer from "../components/ui/screen-container";
import StyledText from "../components/ui/styled-text";
import Button from "../components/ui/button";
import Container from "../components/ui/container";
import Icon from "../components/ui/icon";
import BarChart from "../components/ui/bar-chart";
import RadioButton from "../components/ui/radio-button";

export default function HomeScreen({ navigation }) {
  const {
    stats,
    timeRange, setTimeRange,
    metric, setMetric,
    chartData, periodPracticed, periodMastered
  } = useHomeStats();
  const { t } = useTranslation();

  return (
    <ScreenContainer scrollable>
      <Container border="none" backgroundColor="transparent">
        <StyledText size="md" align="center">{t('quote_text')}</StyledText>
        <StyledText size="xs" color="subtext" align="center">{t('quote_author')}</StyledText>
      </Container>

      <Container>
        <View style={styles.chartHeader}>
          <StyledText size="lg">{t('your_progress')}</StyledText>
          <RadioButton
            options={[{ value: "week", label: t('1W') }, { value: "month", label: t('1M') }]}
            value={timeRange}
            onChange={setTimeRange}
            size="sm"
            variant="secondary"
            style={styles.toggleBtn}
          />
        </View>


        <View style={styles.metricToggle}>
          <Pressable onPress={() => setMetric(metric === "practiced" ? "mastered" : "practiced")}>
            <StyledText size="xs" color="subtext" align="center">
              {t('showing')} <StyledText size="xs" color="accent">{metric === 'practiced' ? t('practiced_words') : t('mastered_words')}</StyledText>{t('tap_to_swap')}
            </StyledText>
          </Pressable>
        </View>
        <BarChart data={chartData} height={120} />

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <StyledText size="lg" color="accent">
              {periodPracticed}
            </StyledText>
            <StyledText size="xs" color="subtext" align="center">
              {t('practiced')}
            </StyledText>
            <StyledText size="xs" color="subtext" align="center">
              {timeRange === 'week' ? t('this_week') : t('this_month')}
            </StyledText>
          </View>

          <View style={styles.statItem}>
            <StyledText size="lg" color="success">
              {periodMastered}
            </StyledText>
            <StyledText size="xs" color="subtext" align="center">
              {t('mastered')}
            </StyledText>
            <StyledText size="xs" color="subtext" align="center">
              {timeRange === 'week' ? t('this_week') : t('this_month')}
            </StyledText>
          </View>
          <View style={styles.statItem}>
            <StyledText size="lg" color="primary">
              {stats.learned}
            </StyledText>
            <StyledText size="xs" color="subtext" align="center">
              {t('total')}
            </StyledText>
            <StyledText size="xs" color="subtext" align="center">
              {t('mastered')}
            </StyledText>
          </View>
        </View>

      </Container>

      <View style={styles.buttonContainer}>
        <Button
          label={t('start_practice')}
          variant="primary"
          size="md"
          leftIcon="play_circle"
          onPress={() => navigation.navigate("Practice")}
        />

        <Button
          label={t('add_new_word')}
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
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: "100%",
  },

  toggleBtn: { width: "30%" },
  metricToggle: { alignItems: 'flex-end' },
  statsRow: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statItem: {
    alignItems: "center",
    flex: 1,
  },
  progressText: {
    textAlign: "center",
    fontWeight: "bold",
  },
  buttonContainer: {
    flex: 1,
    justifyContent: "flex-end",
    gap: 15,
    paddingBottom: 10,
  },
});
