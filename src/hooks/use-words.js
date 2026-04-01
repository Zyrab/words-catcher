import { useState, useCallback, useEffect } from "react";
import { useSQLiteContext } from "expo-sqlite";
import { useFocusEffect } from "@react-navigation/native";

import {
  getLearningWords,
  getMasteredWords,
  getDashboardStats,
  deleteWord,
  resetWordProgress,
  editWord,
} from "../db/queries";

const PAGE_SIZE = 20;

export function useWords() {
  const db = useSQLiteContext();

  const [activeTab, setActiveTab] = useState("Learning");
  const [words, setWords] = useState([]);
  const [stats, setStats] = useState({ learning: 0, learned: 0, total: 0 });

  const [searchQuery, setSearchQuery] = useState("");
  const [offset, setOffset] = useState(0);
  const [sortBy, setSortBy] = useState("newest");
  const [hasMore, setHasMore] = useState(true);

  // --- THE FETCH LOGIC ---
  const fetchWords = (tab, query, currentOffset, currentSort, isLoadMore = false) => {
    const data = tab === "Learning"
      ? getLearningWords(db, PAGE_SIZE, currentOffset, query, currentSort)
      : getMasteredWords(db, PAGE_SIZE, currentOffset, query, currentSort);

    setHasMore(data.length === PAGE_SIZE);

    if (isLoadMore) {
      setWords((prev) => [...prev, ...data]);
    } else {
      setWords(data);
    }
  };

  // --- TRIGGERS ---
  useFocusEffect(
    useCallback(() => {
      setStats(getDashboardStats(db));
      setOffset(0);
      fetchWords(activeTab, searchQuery, 0, sortBy, false);
    }, [db, activeTab])
  );

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      setOffset(0);
      fetchWords(activeTab, searchQuery, 0, sortBy, false);
    }, 300); // 300ms delay for typing, instant for tapping filters

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, sortBy, activeTab]);

  // Infinite Scroll Trigger
  const handleLoadMore = () => {
    if (hasMore) {
      const nextOffset = offset + PAGE_SIZE;
      setOffset(nextOffset);
      fetchWords(activeTab, searchQuery, nextOffset, sortBy, true);
    }
  };

  // --- MODAL HANDLERS (DB Mutators) ---
  const handleEditWord = (id, source, target) => {
    editWord(db, id, source, target);
    setTimeout(() => fetchWords(activeTab, searchQuery, 0, sortBy, false), 300);
  };

  const handleDeleteWord = (id) => {
    deleteWord(db, id);
    setTimeout(() => {
      setStats(getDashboardStats(db));
      fetchWords(activeTab, searchQuery, 0, sortBy, false);
    }, 300);
  };

  const handleResetProgress = (id) => {
    resetWordProgress(db, id);
    setTimeout(() => {
      setStats(getDashboardStats(db));
      fetchWords(activeTab, searchQuery, 0, sortBy, false);
    }, 300);
  };

  return {
    words,
    stats,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    hasMore,
    handleLoadMore,
    handleEditWord,
    handleDeleteWord,
    handleResetProgress,
  };
}
