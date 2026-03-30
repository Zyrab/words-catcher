import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import OnboardingScreen from "../screens/onboarding-screen";
import MainTabs from "./main-tabs";
import AddWordScreen from "../screens/add-word-screen";
import PracticeSession from "../screens/excercises/practice-session";

const Stack = createNativeStackNavigator();

export default function AppStack({ isReturningUser }) {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={isReturningUser ? "Main" : "Onboarding"}
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen
          name="AddWord"
          component={AddWordScreen}
          options={{
            headerShown: true,
            title: "Add New Word",
          }}
        />
        <Stack.Screen
          name="Practice"
          component={PracticeSession}
          options={{
            headerShown: false, // We use our own ExerciseHeader instead
            animation: "slide_from_bottom", // Gives it that "starting a session" feel
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
