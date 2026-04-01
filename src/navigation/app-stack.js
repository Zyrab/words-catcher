import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import OnboardingScreen from "../screens/onboarding-screen";
import MainTabs from "./main-tabs";
import AddWordScreen from "../screens/add-word-screen";
import PracticeSession from "../screens/excercises/practice-session";
import { useSettings } from "../context/settings-context";
import { StatusBar } from "expo-status-bar";

import AppHeader from "../components/layout/app-header";

const Stack = createNativeStackNavigator();

export default function AppStack({ isReturningUser }) {
  const { colors, isDark } = useSettings();
  return (
    <NavigationContainer>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Stack.Navigator
        initialRouteName={isReturningUser ? "Main" : "Onboarding"}
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}
      >
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen
          name="AddWord"
          component={AddWordScreen}
          options={{
            header: () => <AppHeader title="Add Word" button />,
            headerShown: true,
            animation: "fade_from_bottom",
          }}
        />
        <Stack.Screen
          name="Practice"
          component={PracticeSession}
          options={{
            headerShown: false,
            animation: "slide_from_bottom",
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
