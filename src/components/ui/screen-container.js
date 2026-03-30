import React from 'react';
import { View, StyleSheet, KeyboardAvoidingView, ScrollView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettings } from '../../context/settings-context';
import { useDimensions } from '../../hooks/use-dimentions';

export default function ScreenContainer({
    children,
    style,
    disablePadding = false,
    scrollable = false,
    useKeyboard = false,
    keyboardOffset = 0
}) {
    const { colors } = useSettings();
    const { vw, vh } = useDimensions();

    const padding = disablePadding ? 0 : 5 * vw;

    const content = (
        <View style={[styles.container, { padding, gap: 3 * vh }, style]}>
            {children}
        </View>
    );

    const BaseView = scrollable ? ScrollView : View;
    const viewProps = scrollable
        ? { contentContainerStyle: { flexGrow: 1 }, keyboardShouldPersistTaps: 'handled' }
        : { style: { flex: 1 } };

    const interior = (
        <BaseView {...viewProps} showsVerticalScrollIndicator={false}>
            {content}
        </BaseView>
    );

    return (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
            {useKeyboard ? (
                <KeyboardAvoidingView
                    style={{ flex: 1 }}
                    behavior={Platform.OS === 'ios' ? 'padding' : "height"}
                    keyboardVerticalOffset={keyboardOffset}
                >
                    {interior}
                </KeyboardAvoidingView>
            ) : (
                interior
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
    },
    container: {
        flex: 1,
    }
});
