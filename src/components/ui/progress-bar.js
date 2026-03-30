import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { useSettings } from '../../context/settings-context';

export default function ProgressBar({ progress = 0, variant = 'primary', height = 8, style }) {
    const { colors } = useSettings();
    const fillAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(fillAnim, {
            toValue: progress, // Range 0 to 100
            duration: 500,
            useNativeDriver: false,
        }).start();
    }, [progress]);

    const fillColor = variant === 'success' ? colors.success : colors.accent;
    const trackColor = variant === 'success' ? colors.successFaded : colors.accentFaded;

    const width = fillAnim.interpolate({
        inputRange: [0, 100],
        outputRange: ['0%', '100%'],
        extrapolate: 'clamp',
    });

    return (
        <View style={[styles.track, { height, backgroundColor: trackColor, borderRadius: height / 2, overflow: 'hidden' }, style]}>
            <Animated.View 
                style={[
                    styles.fill, 
                    { 
                        width, 
                        backgroundColor: fillColor 
                    }
                ]} 
            />
        </View>
    );
}

const styles = StyleSheet.create({
    track: {
        width: '100%',
    },
    fill: {
        height: '100%',
    }
});
