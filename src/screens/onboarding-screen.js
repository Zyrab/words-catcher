import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useOnboarding } from '../hooks/use-onboarding';

// Design System Molecules
import ScreenContainer from '../components/ui/screen-container';
import StyledText from '../components/ui/styled-text';
import Input from '../components/ui/input';
import Select from '../components/ui/select';
import Button from '../components/ui/button';
import ProgressBar from '../components/ui/progress-bar';

export default function OnboardingScreen({ navigation }) {
    const {
        userName, setUserName,
        nativeLang, setNativeLang,
        learningLang, setLearningLang,
        SUPPORTED_LANGUAGES,
        isDownloading,
        downloadProgress,
        handleContinue
    } = useOnboarding(navigation);

    if (isDownloading) {
        const targetLang = SUPPORTED_LANGUAGES.find(l => l.value === learningLang)?.label;
        return (
            <ScreenContainer disablePadding={false}>
                <View style={styles.downloadContainer}>
                    <StyledText variant="h2" style={styles.title}>
                        Preparing Pack
                    </StyledText>
                    <StyledText variant="body" color="#686A6A" style={{ textAlign: 'center', marginBottom: 20 }}>
                        Downloading your offline {targetLang} module...
                    </StyledText>
                    
                    <ProgressBar progress={downloadProgress} variant="accent" height={16} />
                    
                    <StyledText variant="caption" color="#686A6A" style={{ marginTop: 10 }}>
                        {downloadProgress > 90 ? "Finalizing extraction..." : `${downloadProgress}% Complete`}
                    </StyledText>
                </View>
            </ScreenContainer>
        );
    }

    return (
        <ScreenContainer scrollable disablePadding={false}>
            <View style={styles.header}>
                <StyledText variant="h1" style={styles.title}>
                    Set Up Profile
                </StyledText>
                <StyledText variant="body" color="#686A6A" style={styles.subtitle}>
                    Let's personalize your learning journey before we grab those words!
                </StyledText>
            </View>

            <View style={styles.form}>
                <Input
                    label="Your Name"
                    value={userName}
                    onChangeText={setUserName}
                />

                <Select
                    label="I speak:"
                    value={nativeLang}
                    options={SUPPORTED_LANGUAGES}
                    onSelect={setNativeLang}
                />

                <Select
                    label="I want to learn:"
                    value={learningLang}
                    options={SUPPORTED_LANGUAGES}
                    onSelect={setLearningLang}
                />
            </View>

            <View style={styles.footer}>
                <Button
                    label={isDownloading ? "Downloading Language Pack..." : "Continue"}
                    size="lg"
                    loading={isDownloading}
                    onPress={handleContinue}
                />
            </View>
        </ScreenContainer>
    );
}

const styles = StyleSheet.create({
    header: {
        alignItems: 'center',
        marginTop: 40,
        marginBottom: 20,
    },
    title: {
        textAlign: 'center',
        marginBottom: 10,
    },
    subtitle: {
        textAlign: 'center',
        paddingHorizontal: 20,
    },
    downloadContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    form: {
        flex: 1,
        gap: 24,
        marginTop: 20,
    },
    footer: {
        marginTop: 'auto',
        marginBottom: 20,
    }
});
