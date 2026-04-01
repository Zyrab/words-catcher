import React from "react";
import { StyleSheet, View } from "react-native";
import { useOnboarding } from "../hooks/use-onboarding";
import { useSettings } from "../context/settings-context";
import { useTranslation } from "react-i18next";

// Design System Molecules
import ScreenContainer from "../components/ui/screen-container";
import StyledText from "../components/ui/styled-text";
import Input from "../components/ui/input";
import Select from "../components/ui/select";
import Button from "../components/ui/button";
import ProgressBar from "../components/ui/progress-bar";
import Icon from "../components/ui/icon";
import Container from "../components/ui/container";

export default function OnboardingScreen({ navigation }) {
  const {
    userName,
    setUserName,
    nativeLang,
    setNativeLang,
    learningLang,
    setLearningLang,
    SUPPORTED_LANGUAGES,
    isDownloading,
    downloadProgress,
    handleContinue,
  } = useOnboarding(navigation);
  const { t } = useTranslation();

  if (isDownloading) {
    const targetLang = SUPPORTED_LANGUAGES.find((l) => l.value === learningLang)?.label;
    return (
      <ScreenContainer disablePadding={false}>
        <View style={styles.downloadContainer}>
          <StyledText size="xl">{t('preparing_pack')}</StyledText>
          <StyledText size="md" align="center" color="subtext">{t('downloading_pack', { lang: targetLang })}</StyledText>

          <ProgressBar progress={downloadProgress} variant="accent" height={16} showPercent={false} />

          <StyledText size="sm" color="subtext" >
            {downloadProgress > 90 ? t('finalizing_extraction') : t('percent_complete', { percent: downloadProgress })}
          </StyledText>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollable disablePadding={false}>
      <View style={styles.header}>
        <Icon name="logo" size={30} />
        <StyledText size="4xl" align="center">{t('app_title')} <StyledText size="4xl" color="accent">{t('app_title_accent')}</StyledText></StyledText>
        <StyledText size="lg" align="center" color="subtext">{t('app_subtitle')}</StyledText>
      </View>

      <Container items="start" style={styles.form}>
        <Input label={t('your_name')} value={userName} onChangeText={setUserName} />

        <Select label={t('i_speak')} value={nativeLang} options={SUPPORTED_LANGUAGES} onSelect={setNativeLang} />

        <Select
          label={t('i_want_to_learn')}
          value={learningLang}
          options={SUPPORTED_LANGUAGES}
          onSelect={setLearningLang}
        />
      </Container>

      <View style={styles.footer}>
        <Button
          label={isDownloading ? t('downloading_btn') : t('lets_start')}
          size="md"
          rightIcon="arrow_right"
          loading={isDownloading}
          onPress={handleContinue}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: "center", marginTop: 40 },
  downloadContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    gap: 20
  },
  form: { marginTop: "auto" },
  footer: { marginTop: "auto", marginBottom: 20 },
});
