import * as SQLite from 'expo-sqlite';

/**
 * Initializes the local database and creates the necessary tables if they don't exist.
 * We use a synchronous connection approach for easier usage in the app.
 */
export const openDatabase = () => {
  return SQLite.openDatabaseSync('wordscatcher.db');
};

/**
 * Creates the initial schema
 */
export const setupDatabase = (db: SQLite.SQLiteDatabase) => {
  try {
    // 1. Words table for vocabulary
    db.execSync(`
      CREATE TABLE IF NOT EXISTS words (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        source_word TEXT NOT NULL,
        target_word TEXT NOT NULL,
        progress_index INTEGER DEFAULT 0,
        status TEXT DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 2. Settings table for language config and font size
    db.execSync(`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);
    // 3. Daily Stats table for charts and streaks
    db.execSync(`
      CREATE TABLE IF NOT EXISTS daily_stats (
        date TEXT PRIMARY KEY, -- Format: 'YYYY-MM-DD'
        words_practiced INTEGER DEFAULT 0,
        words_mastered INTEGER DEFAULT 0
      );
    `);
  } catch (error) {
    console.error("Error setting up DB schema:", error);
  }
};
