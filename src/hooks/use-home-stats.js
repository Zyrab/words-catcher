import { useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useSQLiteContext } from "expo-sqlite";
import { getSettings, getDashboardStats } from "../db/queries";

export function useHomeStats() {
    const db = useSQLiteContext();
    const [userName, setUserName] = useState("");
    const [stats, setStats] = useState({ total: 0, learning: 0, learned: 0 });

    useFocusEffect(
        useCallback(() => {
            const settings = getSettings(db);
            if (settings["userName"]) {
                setUserName(settings["userName"]);
            }

            const currentStats = getDashboardStats(db);
            setStats(currentStats);
        }, [db])
    );

    const progressPercentage = stats.total === 0 ? 0 : Math.round((stats.learned / stats.total) * 100);

    return {
        userName,
        stats,
        progressPercentage
    };
}
