import { createContext, useState, useEffect, useContext } from "react";
import { useSQLiteContext } from "expo-sqlite";
import { useColorScheme } from "react-native";
import i18n from "../i18n";
import { requestNotificationPermissionsAsync, scheduleDailyReminders, cancelAllReminders } from "../utils/notifications";

// 1. Create the empty Context (The Radio Station)
export const SettingsContext = createContext();

// 2. Create the Provider (The Broadcasting Tower)
export function SettingsProvider({ children }) {
  const db = useSQLiteContext();
  const systemColorScheme = useColorScheme();

  // The settings states
  const [typography, setTypography] = useState("Medium");
  const [theme, setTheme] = useState("System");
  const [remindersEnabled, setRemindersEnabled] = useState(false);
  const [reminderTimes, setReminderTimes] = useState(["08:00 AM", "06:00 PM"]);
  const [appLanguage, setAppLanguage] = useState("en");

  // Load saved settings from SQLite on startup
  useEffect(() => {
    // Assuming you have a simple key-value settings table.
    // Adjust this query if your table structure is different.
    const rows = db.getAllSync("SELECT key, value FROM settings");

    rows.forEach((row) => {
      if (row.key === "typography") setTypography(row.value);
      if (row.key === "theme") setTheme(row.value);
      if (row.key === "reminders") setRemindersEnabled(row.value === "true");
      if (row.key === "reminderTimes") {
        try {
          const parsed = JSON.parse(row.value);
          if (Array.isArray(parsed)) setReminderTimes(parsed);
        } catch (e) {
          console.log("Failed to parse reminderTimes", e);
        }
      }
      if (row.key === "nativeLang") {
        setAppLanguage(row.value);
        i18n.changeLanguage(row.value);
      }
    });
  }, []);

  // Functions to change the setting AND save it to the database instantly
  const updateTypography = (newSize) => {
    setTypography(newSize);
    db.runSync(`INSERT OR REPLACE INTO settings (key, value) VALUES ('typography', ?)`, [newSize]);
  };

  const updateTheme = (newTheme) => {
    setTheme(newTheme);
    db.runSync(`INSERT OR REPLACE INTO settings (key, value) VALUES ('theme', ?)`, [newTheme]);
  };

  const updateReminders = async (isEnabled) => {
    setRemindersEnabled(isEnabled);
    db.runSync(`INSERT OR REPLACE INTO settings (key, value) VALUES ('reminders', ?)`, [String(isEnabled)]);

    if (isEnabled) {
      const hasPermission = await requestNotificationPermissionsAsync();
      if (hasPermission) {
        scheduleDailyReminders(reminderTimes);
      } else {
        alert("Please enable notification permissions in your device settings.");
        setRemindersEnabled(false);
        db.runSync(`INSERT OR REPLACE INTO settings (key, value) VALUES ('reminders', ?)`, ["false"]);
      }
    } else {
      cancelAllReminders();
    }
  };

  const updateReminderTimes = (newTimes) => {
    setReminderTimes(newTimes);
    db.runSync(`INSERT OR REPLACE INTO settings (key, value) VALUES ('reminderTimes', ?)`, [JSON.stringify(newTimes)]);
    if (remindersEnabled) {
      scheduleDailyReminders(newTimes);
    }
  };

  const updateLanguage = (newLang) => {
    setAppLanguage(newLang);
    i18n.changeLanguage(newLang);
    db.runSync(`INSERT OR REPLACE INTO settings (key, value) VALUES ('nativeLang', ?)`, [newLang]);
  };

  // 🎨 Dynamic Theme Resolution
  const isDark = theme === "System" ? systemColorScheme === "dark" : theme === "Dark";

  const colors = {
    ...(isDark
      ? {
        // --- WARM DARK THEME ---
        // Replaced sterile #333 with a deep, warm espresso/charcoal
        background: "#2A2621",
        surface: "#36312B",
        text: "#FEF8E7",
        // Lightened subtext slightly to guarantee WCAG AA contrast against surface
        subtext: "#AFAAA0",
        // Warmed up the border to fit the new background
        border: "#4A443A",

        // --- DARK SEMANTIC COLORS (Desaturated & Lightened) ---
        // Softened orange that won't vibrate against dark backgrounds
        accent: "#E67E22",
        accentFaded: "rgba(230, 126, 34, 0.3)",
        accentOpac: "rgba(230, 126, 34, 0.1)",
        // Light, pastel green/red for actual legibility in dark mode
        success: "#5DBB5D",
        successFaded: "rgba(93, 187, 93, 0.2)",
        error: "#E56376",
        errorFaded: "rgba(229, 99, 118, 0.2)",
      }
      : {
        // --- COZY LIGHT THEME (Mostly Unchanged) ---
        background: "#FEF8E7",
        surface: "#ffffff",
        text: "#1A1A1A",
        // TWEAK: Original #999999 failed contrast on #FEF8E7 (ratio ~2.6:1). 
        // Darkened to #706C61 to ensure readable text for accessibility.
        subtext: "#706C61",
        border: "#E5D3A3",

        // --- LIGHT SEMANTIC COLORS (Deep & Saturated) ---
        accent: "#D35400",
        // Unified the hue to match the #D35400 hex precisely
        accentFaded: "rgba(211, 84, 0, 0.15)",
        accentOpac: "rgba(211, 84, 0, 0.05)",
        success: "hsl(120, 100%, 25%)",
        successFaded: "hsla(120, 100%, 25%, 0.15)",
        error: "hsl(350, 85%, 42%)",
        errorFaded: "hsla(350, 85%, 42%, 0.15)",
      })
  };
  // Bundle everything we want to broadcast
  const value = {
    typography,
    updateTypography,
    theme,
    updateTheme,
    remindersEnabled,
    updateReminders,
    reminderTimes,
    updateReminderTimes,
    colors,
    isDark,
    appLanguage,
    updateLanguage,
  };

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
