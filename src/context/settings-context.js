import { createContext, useState, useEffect, useContext } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import { useColorScheme } from 'react-native';

// 1. Create the empty Context (The Radio Station)
export const SettingsContext = createContext();

// 2. Create the Provider (The Broadcasting Tower)
export function SettingsProvider({ children }) {
    const db = useSQLiteContext();
    const systemColorScheme = useColorScheme();

    // The settings states
    const [typography, setTypography] = useState('Medium');
    const [theme, setTheme] = useState('System');
    const [remindersEnabled, setRemindersEnabled] = useState(false);

    // Load saved settings from SQLite on startup
    useEffect(() => {
        // Assuming you have a simple key-value settings table.
        // Adjust this query if your table structure is different.
        const rows = db.getAllSync('SELECT key, value FROM settings');

        rows.forEach(row => {
            if (row.key === 'typography') setTypography(row.value);
            if (row.key === 'theme') setTheme(row.value);
            if (row.key === 'reminders') setRemindersEnabled(row.value === 'true');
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

    const updateReminders = (isEnabled) => {
        setRemindersEnabled(isEnabled);
        // SQLite stores strings/numbers best, so we convert the boolean to a string
        db.runSync(`INSERT OR REPLACE INTO settings (key, value) VALUES ('reminders', ?)`, [String(isEnabled)]);
    };

    // 🎨 Dynamic Theme Resolution
    const isDark = theme === 'System' ? systemColorScheme === 'dark' : theme === 'Dark';

    const colors = {
        accent: '#D35400',
        accentFaded: '#FADBAA',
        success: '#1E8449',
        successFaded: '#D5F5E3',
        error: '#E74C3C',
        errorFaded: '#FADBD8',
        ...(isDark ? {
            background: '#333333',
            surface: '#444444',
            text: '#FEF8E7',
            subtext: '#9E9B94',
            border: '#3E3A31',
        } : {
            background: '#FEF8E7',
            surface: '#ffffff',
            text: '#1A1A1A',
            subtext: '#999999',
            border: '#E5D3A3',
        })
    };

    // Bundle everything we want to broadcast
    const value = {
        typography, updateTypography,
        theme, updateTheme,
        remindersEnabled, updateReminders,
        colors, isDark
    };

    return (
        <SettingsContext.Provider value={value}>
            {children}
        </SettingsContext.Provider>
    );
}

export const useSettings = () => useContext(SettingsContext);
