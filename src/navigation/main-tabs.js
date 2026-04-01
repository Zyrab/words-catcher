import { View } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useSettings } from "../context/settings-context";
import { useDimensions } from "../hooks/use-dimentions";

import HomeScreen from "../screens/home-screen";
import WordsScreen from "../screens/words-screen";
import SettingsScreen from "../screens/settings-screen";
import Icon from "../components/ui/icon";
import StyledText from "../components/ui/styled-text";
import AppHeader from "../components/layout/app-header";
import { useTranslation } from "react-i18next";

const Tab = createBottomTabNavigator();

export default function MainTabs() {
  const { colors } = useSettings();
  const { vh, width, vw } = useDimensions();
  const { t } = useTranslation();

  const getTabLabel = (name) => {
    switch (name) {
      case "Home": return t('home_tab');
      case "Words": return t('words_tab');
      case "Settings": return t('settings_tab');
      default: return name;
    }
  };

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        header: () => <AppHeader title={getTabLabel(route.name)} />,
        animation: "shift",
        tabBarPosition: "bottom",
        // headerShown: false,
        tabBarIcon: ({ focused }) => {
          const activeColor = colors.accentFaded;
          const inactiveColor = focused ? colors.text : colors.subtext;

          return (
            <View
              style={{
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 16,
                backgroundColor: focused ? activeColor : "transparent",
                minWidth: vw * 20,
                minHeight: vw * 16,
              }}
            >
              <Icon name={route.name.toLowerCase()} color={inactiveColor} size={6.5} />

              <StyledText size="xs" color={inactiveColor}>
                {getTabLabel(route.name)}
              </StyledText>
            </View>
          );
        },
        tabBarShowLabel: false,
        tabBarPosition: "bottom",
        tabBarLabelPosition: "beside-icon",
        sceneStyle: { backgroundColor: colors.background },
        tabBarStyle: {
          backgroundColor: colors.surface,
          paddingBottom: 2 * vh,
          paddingTop: 2 * vh,
          height: 10 * vh,
          paddingHorizontal: (width - vw * 75) / 2,
          alignItems: "center",
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Words" component={WordsScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}
