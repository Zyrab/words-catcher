#### Project Overview
Name: WordsCatcher
Stack: React Native (Expo), Expo Router / React Navigation, Expo SQLite
Purpose: A localized language learning and vocabulary retention app with gamified practice sessions.

#### Core Development Rules
 - Database Connections: Never manually call openDatabase inside screens. Always use the SQLiteProvider in App.js to manage the lifecycle and the useSQLiteContext() hook inside components to prevent Android NullPointerException race conditions.
 - Database Writes: Always wrap INSERT, UPDATE, or DELETE operations inside db.withTransactionSync() to ensure atomic saves and prevent data corruption during fast navigation.
 - Keyboard Handling: For screens with text inputs, always wrap the main layout in a KeyboardAvoidingView set to behavior="padding" (iOS) or undefined (Android).
 - Scrollable Forms: If a header is present, wrap the inner content of the KeyboardAvoidingView in a ScrollView and apply keyboardVerticalOffset to compensate for the header height.
 - Global State: Use React Context for app-wide settings like Typography and Theme. Do not pass these as props through multiple screens.
 - Animations: Use the native Animated API for all game interactions (success/failure flashes, fading). Avoid third-party animation libraries unless absolutely necessary.

#### Established Components && Logic

### Database & Schema
- Built a local SQLite schema tracking words, their translation mappings (source/target), progress index (0-100), and status (active/mastered).
- Implemented a settings table to persist user preferences across sessions.

### Vocabulary Management (AddWordScreen & WordsScreen)
- Integrated debounced text input to pause translation API calls until the user stops typing.
- Built a reversible translation UI with dynamic language swapping.
- **Offline Translation:** Google ML Kit is fully functional and implemented natively for offline, on-device translation.
- Created a paginated library view using FlatList.
- Implemented custom segmented controls (Tabs) to toggle between "Learning" and "Learned" vocabularies.

### Practice Engine (PracticeSession)
- Built a parent state machine to manage the flow of exercises without unmounting the session.
- Match Pairs Game: 2x6 grid using Animated.Value for color interpolation (green/red feedback) and opacity fading upon successful matches. Includes complex array shuffling to refill the board dynamically.
- Selection Game: 1-of-4 multiple choice logic that automatically filters out the correct answer from the distractors to prevent duplicate options.
- Typing Game: Text input exercise featuring a "Smart Hint" algorithm that reveals the next correct character based on the user's current valid input string.
- Performance Report: Calculates XP gained during the session, updates the database, and flags words that hit the 100% mastery threshold.

### Settings & Preferences
- Created a centralized SettingsContext to manage and broadcast Typography, Theme, and Reminder preferences.
- Built reusable segmented toggle buttons and time-pill components matching the app's warm, rounded UI aesthetic.

#### Current Focus: Play Store Test Release Preparation
- **Performance:** Optimize React rendering cycles (`useMemo`, `useCallback`), list rendering (`FlatList` optimizations), and animation performance across all screens.
- **UI & UX:** Perfect the look and feel by refining components, implementing rich micro-animations, ensuring consistent typography, and polishing accessibility.
- **AI/Logic:** Improve algorithms (like Spaced Repetition or Practice Engine logic) to provide smarter practice sessions.
- **Deployment:** Ensure all native modules, assets (icons/splashes), and configurations are production-ready for Google Play Store internal testing.