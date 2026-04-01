import { useState, useEffect } from 'react';
import * as Localization from 'expo-localization';
import i18n from '../i18n';
import { useSQLiteContext } from 'expo-sqlite';
import { verifyAndDownload } from '../../modules/words-catcher-translation';
import { setSetting } from '../db/queries';

const SUPPORTED_LANGUAGES = [
    { label: "English", value: "en" },
    { label: "ქართული", value: "ka" },
    { label: "Spanish", value: "es" },
    { label: "French", value: "fr" },
    { label: "German", value: "de" },
];

export function useOnboarding(navigation) {
    const db = useSQLiteContext();
    const systemLanguageCode = Localization.getLocales()[0]?.languageCode || "en";
    const isSupported = SUPPORTED_LANGUAGES.some((lang) => lang.value === systemLanguageCode);
    const safeDefaultLang = isSupported ? systemLanguageCode : "en";

    const [userName, setUserName] = useState("");
    const [nativeLang, setNativeLang] = useState(safeDefaultLang);
    const [learningLang, setLearningLang] = useState("es");
    const [isDownloading, setIsDownloading] = useState(false);
    const [downloadProgress, setDownloadProgress] = useState(0);

    useEffect(() => {
        i18n.changeLanguage(nativeLang);
    }, [nativeLang]);

    const handleContinue = async () => {
        if (!userName.trim()) return alert("Please enter your name!");
        if (nativeLang === learningLang) return alert("Languages must be different!");

        setIsDownloading(true);
        setDownloadProgress(10); // Base initiation size

        // Simulating network progress up to ~90% while waiting for translation module to finish
        const progressInterval = setInterval(() => {
            setDownloadProgress(prev => {
                if (prev >= 90) return prev;
                return prev + Math.floor(Math.random() * 10) + 5;
            });
        }, 500);

        try {
            await verifyAndDownload(nativeLang, learningLang);

            clearInterval(progressInterval);
            setDownloadProgress(100);

            setSetting(db, "userName", userName);
            setSetting(db, "nativeLang", nativeLang);
            setSetting(db, "learningLang", learningLang);

            // Let the user see the 100% completion before replacing screen
            setTimeout(() => {
                navigation.replace("Main");
            }, 600);

        } catch (error) {
            clearInterval(progressInterval);
            alert("Download failed.");
            setIsDownloading(false);
            setDownloadProgress(0);
        }
    };

    return {
        userName, setUserName,
        nativeLang, setNativeLang,
        learningLang, setLearningLang,
        SUPPORTED_LANGUAGES,
        isDownloading,
        downloadProgress,
        handleContinue
    };
}
