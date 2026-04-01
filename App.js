import { useState } from "react";
import { ActivityIndicator, View, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { SQLiteProvider } from "expo-sqlite";
import { SettingsProvider } from "./src/context/settings-context";
import "./src/i18n";

// We only need these logic functions now
import { getSettings } from "./src/db/queries";
import { setupDatabase } from "./src/db/schema";

import AppStack from "./src/navigation/app-stack";

export default function App() {
  const [isAppReady, setIsAppReady] = useState(false);
  const [isReturningUser, setIsReturningUser] = useState(false);

  // This function runs internally AFTER the database is safely opened
  const handleInit = (db) => {
    try {
      // 1. Create tables if they don't exist
      setupDatabase(db);

      // 2. Check for existing settings
      const settings = getSettings(db);
      if (settings["nativeLang"]) {
        setIsReturningUser(true);
      }
    } catch (error) {
      console.error("Initialization Error:", error);
    } finally {
      // 3. App is now officially ready to show screens
      setIsAppReady(true);
    }
  };

  // While SQLiteProvider is waking up, show the loader
  if (!isAppReady) {
    return (
      <View style={styles.center}>
        {/* We need the Provider here even for the loader to ensure it starts the init process */}
        <SQLiteProvider databaseName="wordscatcher.db" onInit={handleInit}>
          <ActivityIndicator size="large" color="#007AFF" />
        </SQLiteProvider>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <SQLiteProvider databaseName="wordscatcher.db" onInit={handleInit}>
        <SettingsProvider>
          <AppStack isReturningUser={isReturningUser} />
        </SettingsProvider>
      </SQLiteProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
});
