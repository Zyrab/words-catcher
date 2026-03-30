import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { useSettings } from '../../context/settings-context';
import { useDimensions } from '../../hooks/use-dimentions';

export default function StyledText({ children, variant = 'md', style, color = 'text', ...props }) {
    const { typography, colors } = useSettings();
    const { scaleIndex } = useDimensions();

    const sizeMultiplier = {
        Small: 0.85,
        Medium: 1,
        Big: 1.2
    }[typography] || 1;

    const sizes = {
        "4xl": 40,
        "3xl": 34,
        "2xl": 28,
        xl: 24,
        lg: 20,
        md: 16,
        sm: 14,
        xs: 12,
    };

    const baseSize = sizes[variant] || sizes.md;

    const finalSize = baseSize * scaleIndex * sizeMultiplier;


    return (
        <Text
            allowFontScaling={false}
            style={[
                {
                    fontFamily: 'System',
                    fontSize: finalSize,
                    color: colors[color] || color,
                },
                style
            ]}
            {...props}
        >
            {children}
        </Text>
    );
}
