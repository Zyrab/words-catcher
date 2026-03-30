import React, { useState, useRef, useEffect } from 'react';
import { View, TextInput, Animated, StyleSheet } from 'react-native';
import { useSettings } from '../../context/settings-context';
import { useDimensions } from '../../hooks/use-dimentions';

export default function Input({ label, value, onChangeText, onFocus, onBlur, ...props }) {
    const { colors } = useSettings();
    const { vh, scaleIndex } = useDimensions();
    
    const [isFocused, setIsFocused] = useState(false);
    const floatAnim = useRef(new Animated.Value(value ? 1 : 0)).current;

    useEffect(() => {
        Animated.timing(floatAnim, {
            toValue: isFocused || value ? 1 : 0,
            duration: 150,
            useNativeDriver: false,
        }).start();
    }, [isFocused, value]);

    const handleFocus = (e) => {
        setIsFocused(true);
        if (onFocus) onFocus(e);
    };

    const handleBlur = (e) => {
        setIsFocused(false);
        if (onBlur) onBlur(e);
    };

    // Responsive fonts
    const baseFontSize = 16 * scaleIndex;
    const floatedFontSize = 12 * scaleIndex;

    const top = floatAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [2.5 * vh, 0 * vh]
    });

    const fontSize = floatAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [baseFontSize, floatedFontSize]
    });

    const color = floatAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [colors.subtext, colors.accent]
    });

    return (
        <View style={[
            styles.container, 
            { 
                paddingTop: 2 * vh, 
                paddingBottom: 1 * vh, 
                borderColor: isFocused ? colors.accent : colors.border, 
                borderBottomWidth: 2 
            }
        ]}>
            <Animated.Text 
                allowFontScaling={false}
                style={[styles.label, { top, fontSize, color }]}
            >
                {label}
            </Animated.Text>
            <TextInput
                value={value}
                onChangeText={onChangeText}
                onFocus={handleFocus}
                onBlur={handleBlur}
                allowFontScaling={false}
                style={[
                    styles.input,
                    { 
                        color: colors.text,
                        fontSize: baseFontSize,
                        paddingVertical: 1 * vh,
                    }
                ]}
                selectionColor={colors.accent}
                {...props}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'relative',
        width: '100%',
    },
    label: {
        position: 'absolute',
        left: 0,
        fontWeight: '500',
    },
    input: {
        width: '100%',
        fontFamily: 'System', // Matches StyledText typography root
    }
});
