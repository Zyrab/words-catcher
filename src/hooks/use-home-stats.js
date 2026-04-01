import { useState, useCallback, useMemo } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useSQLiteContext } from "expo-sqlite";
import { getSettings, getDashboardStats, getChartData } from "../db/queries";

export function useHomeStats() {
    const db = useSQLiteContext();
    const [userName, setUserName] = useState("");
    const [stats, setStats] = useState({ total: 0, learning: 0, learned: 0 });

    // UI Selections for the chart
    const [timeRange, setTimeRange] = useState("week"); // 'week' or 'month'
    const [metric, setMetric] = useState("practiced"); // 'practiced' or 'mastered'

    const [dailyData, setDailyData] = useState([]);

    useFocusEffect(
        useCallback(() => {
            const settings = getSettings(db);
            if (settings["userName"]) {
                setUserName(settings["userName"]);
            }

            const currentStats = getDashboardStats(db);
            setStats(currentStats);

            // Fetch the last 30 days of data once
            const rawChartData = getChartData(db, 30);
            setDailyData(rawChartData);
        }, [db])
    );

    const processedChart = useMemo(() => {
        const numDays = timeRange === 'week' ? 7 : 30;

        // Generate last `numDays` dates correctly considering local time
        const dates = [];
        for (let i = numDays - 1; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            dates.push({ date: dateStr, d, practiced: 0, mastered: 0 });
        }

        // Merge DB data
        dailyData.forEach(row => {
            const entry = dates.find(d => d.date === row.date);
            if (entry) {
                entry.practiced = row.words_practiced;
                entry.mastered = row.words_mastered;
            }
        });

        // Return structured data for chart & summary
        let chartPoints = [];
        let periodPracticed = 0;
        let periodMastered = 0;

        if (timeRange === 'week') {
            const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
            chartPoints = dates.map(d => {
                periodPracticed += d.practiced;
                periodMastered += d.mastered;
                return {
                    label: days[d.d.getDay()],
                    value: metric === 'practiced' ? d.practiced : d.mastered
                };
            });
        } else {
            // Group 30 days into 7 buckets
            chartPoints = Array.from({ length: 7 }, () => ({ label: '', value: 0 }));

            dates.forEach((d, idx) => {
                periodPracticed += d.practiced;
                periodMastered += d.mastered;

                const bucketIdx = Math.floor(idx / (30 / 7));
                const safeBucket = Math.min(bucketIdx, 6);

                chartPoints[safeBucket].value += (metric === 'practiced' ? d.practiced : d.mastered);

                // Use the day of month for the middle of the bucket as label
                if (!chartPoints[safeBucket].label || idx % Math.ceil(30 / 7) === Math.floor(30 / 14)) {
                    chartPoints[safeBucket].label = d.d.getDate().toString();
                }
            });
        }

        return { chartPoints, periodPracticed, periodMastered };

    }, [dailyData, timeRange, metric]);

    const progressPercentage = stats.total === 0 ? 0 : Math.round((stats.learned / stats.total) * 100);

    return {
        userName,
        stats,
        progressPercentage,
        timeRange,
        setTimeRange,
        metric,
        setMetric,
        chartData: processedChart.chartPoints,
        periodPracticed: processedChart.periodPracticed,
        periodMastered: processedChart.periodMastered
    };
}
