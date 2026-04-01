import * as SQLite from 'expo-sqlite';

export type Word = {
  id: number;
  source_word: string;
  target_word: string;
  progress_index: number;
  status: 'active' | 'mastered';
  created_at: string;
};

/**
 * Inserts a new word into the active learning list.
 */
export const insertWord = (db: SQLite.SQLiteDatabase, source: string, target: string) => {
  return db.withTransactionSync(() => {
    db.runSync(
      'INSERT INTO words (source_word, target_word, progress_index, status) VALUES (?, ?, 0, "active")',
      source,
      target
    );
  });
};

/**
 * Gets a paginated, filtered, and sorted list of words currently being learned.
 */
export const getLearningWords = (
  db: SQLite.SQLiteDatabase,
  limit = 50,
  offset = 0,
  searchQuery = "",
  sortBy = "newest" // Options: 'newest', 'progress', 'alphabetical'
): Word[] => {
  let query = 'SELECT * FROM words WHERE status = "active"';
  const params: any[] = [];

  // 1. Handle Search
  if (searchQuery.trim() !== "") {
    query += ' AND (source_word LIKE ? OR target_word LIKE ?)';
    const likeQuery = `%${searchQuery.trim()}%`;
    params.push(likeQuery, likeQuery);
  }

  // 2. Handle Sorting
  if (sortBy === "progress") {
    query += ' ORDER BY progress_index ASC'; // Lowest progress first (needs practice)
  } else if (sortBy === "alphabetical") {
    query += ' ORDER BY source_word ASC'; // A-Z
  } else {
    query += ' ORDER BY created_at DESC'; // Newest first (Default)
  }

  // 3. Handle Pagination
  query += ' LIMIT ? OFFSET ?';
  params.push(limit, offset);

  // Spread the params array into the function
  return db.getAllSync<Word>(query, ...params);
};

/**
 * Gets a paginated, filtered, and sorted list of mastered words.
 */
export const getMasteredWords = (
  db: SQLite.SQLiteDatabase,
  limit = 50,
  offset = 0,
  searchQuery = "",
  sortBy = "newest"
): Word[] => {
  let query = 'SELECT * FROM words WHERE status = "mastered"';
  const params: any[] = [];

  if (searchQuery.trim() !== "") {
    query += ' AND (source_word LIKE ? OR target_word LIKE ?)';
    const likeQuery = `%${searchQuery.trim()}%`;
    params.push(likeQuery, likeQuery);
  }

  if (sortBy === "alphabetical") {
    query += ' ORDER BY source_word ASC';
  } else {
    query += ' ORDER BY created_at DESC';
  }

  query += ' LIMIT ? OFFSET ?';
  params.push(limit, offset);

  return db.getAllSync<Word>(query, ...params);
};

/**
 * Updates a word's progress index. If it reaches 100, its status changes to 'mastered'.
 */
export const updateWordProgress = (db: SQLite.SQLiteDatabase, id: number, pointsToAdd: number) => {
  db.withTransactionSync(() => {
    db.runSync(`
      UPDATE words 
      SET 
        progress_index = MAX(0, progress_index + ?),
        status = CASE 
          WHEN progress_index + ? >= 100 THEN 'mastered' 
          ELSE 'active' 
        END
      WHERE id = ?
    `, pointsToAdd, pointsToAdd, id);
  });
};

/**
 * Edits the translations of an existing word.
 */
export const editWord = (db: SQLite.SQLiteDatabase, id: number, source: string, target: string) => {
  return db.withTransactionSync(() => {
    db.runSync(
      'UPDATE words SET source_word = ?, target_word = ? WHERE id = ?',
      source,
      target,
      id
    );
  });
};

/**
 * Reverts a mastered word back to active and resets its progress.
 */
export const resetWordProgress = (db: SQLite.SQLiteDatabase, id: number) => {
  return db.withTransactionSync(() => {
    db.runSync('UPDATE words SET progress_index = 0, status = "active" WHERE id = ?', id);
  });
};

/**
 * Deletes a word. (Optional feature, usually only for 'active' words as per rules).
 */
export const deleteWord = (db: SQLite.SQLiteDatabase, id: number) => {
  return db.withTransactionSync(() => {
    db.runSync('DELETE FROM words WHERE id = ?', id);
  });
};

/**
 * Retrieves quick aggregate stats for the dashboard.
 */
export const getDashboardStats = (db: SQLite.SQLiteDatabase) => {
  const total = db.getFirstSync<{ count: number }>('SELECT COUNT(id) as count FROM words') || { count: 0 };
  const learning = db.getFirstSync<{ count: number }>('SELECT COUNT(id) as count FROM words WHERE status = "active"') || { count: 0 };
  const learned = db.getFirstSync<{ count: number }>('SELECT COUNT(id) as count FROM words WHERE status = "mastered"') || { count: 0 };

  return {
    total: total.count,
    learning: learning.count,
    learned: learned.count
  };
};
/**
 * Logs daily activity. 
 * Call this when a user reviews a word.
 * isMastered should be 1 if the word reached 100 progress, otherwise 0.
 */
export const logDailyActivity = (db: SQLite.SQLiteDatabase, isPracticed: number = 0, isMastered: number = 0) => {
  return db.withTransactionSync(() => {
    // Uses standard YYYY-MM-DD format based on local time
    const today = new Date().toISOString().split('T')[0];

    db.runSync(`
      INSERT INTO daily_stats (date, words_practiced, words_mastered)
      VALUES (?, ?, ?)
      ON CONFLICT(date) DO UPDATE SET 
        words_practiced = words_practiced + 1,
        words_mastered = words_mastered + excluded.words_mastered;
    `, today, isPracticed, isMastered);
  });
};
/**
 * Gets stats for the last X days for a bar chart.
 */
export const getChartData = (db: SQLite.SQLiteDatabase, days = 7) => {
  return db.getAllSync<{ date: string, words_practiced: number, words_mastered: number }>(
    'SELECT * FROM daily_stats ORDER BY date DESC LIMIT ?',
    days
  );
};

/**
 * Gets mixed words for practice sessions to encourage varied learning.
 * E.g., Grabs 20 words where most are active, maybe a few mastered ones for repetition.
 */
export const getPracticeWords = (db: SQLite.SQLiteDatabase, limit = 20): Word[] => {
  return db.getAllSync<Word>(
    'SELECT * FROM words WHERE status = "active" ORDER BY RANDOM() LIMIT ?',
    limit
  );
};

// -- Settings Queries --

/**
 * Upsert a single setting value.
 */
export const setSetting = (db: SQLite.SQLiteDatabase, key: string, value: string) => {
  return db.withTransactionSync(() => {
    db.runSync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', key, value);
  });
};

/**
 * Retrieve all settings as a key-value object.
 */
export const getSettings = (db: SQLite.SQLiteDatabase): Record<string, string> => {
  const settingsRows = db.getAllSync<{ key: string, value: string }>('SELECT * FROM settings');
  const result: Record<string, string> = {};
  for (const row of settingsRows) {
    result[row.key] = row.value;
  }
  return result;
};
