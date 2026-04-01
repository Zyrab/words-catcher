import { Pressable, StyleSheet, View } from "react-native";
import Container from "../ui/container";
import Icon from "../ui/icon";
import StyledText from "../ui/styled-text";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSettings } from "../../context/settings-context";
import { useTranslation } from "react-i18next";

export default function AppHeader({ title, button = false }) {
  const navigation = useNavigation();
  const { colors } = useSettings();
  const { t } = useTranslation();
  return (
    <SafeAreaView style={{ backgroundColor: colors.surface }}>
      <Container border="none" radius={0} padding={0} style={styles.containerStyles}>
        <View style={styles.logoWrapper}>
          {button && (
            <Pressable onPress={navigation.goBack}>
              <Icon name="arrow_left" color={colors.text} />
            </Pressable>
          )}
          <Icon name="logo" />
          <StyledText size="sm">{t('app_title')}</StyledText>
          <StyledText size="sm" color="accent">{t('app_title_accent')}</StyledText>
        </View>
        {title && <StyledText size="lg">{title}</StyledText>}
      </Container>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  containerStyles: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  logoWrapper: { flexDirection: "row", gap: 4, alignItems: "center" },
});
