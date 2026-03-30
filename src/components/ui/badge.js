import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useSettings } from '../../context/settings-context';
import StyledText from './styled-text';
import { useDimensions } from '../../hooks/use-dimentions';

export default function Badge({ label, variant = 'surface', style }) {
    const { colors } = useSettings();
    const { vw, vh } = useDimensions();

    const getColors = () => {
        switch(variant) {
            case 'success': return { bg: colors.successFaded, text: colors.success };
            case 'error': return { bg: colors.errorFaded, text: colors.error };
            case 'accent': return { bg: colors.accent, text: colors.background }; // High contrast
            case 'surface':
            default: return { bg: colors.surface, text: colors.text };
        }
    };

    const variantColors = getColors();

    return (
        <View style={[
            styles.container, 
            { 
                backgroundColor: variantColors.bg, 
                borderColor: colors.border,
                borderWidth: variant === 'surface' ? 1 : 0,
                paddingHorizontal: 2.5 * vw,
                paddingVertical: 0.8 * vh,
                borderRadius: 50,
            },
            style
        ]}>
            <StyledText variant="caption" color={variantColors.text} style={{ fontWeight: '600' }}>
                {label}
            </StyledText>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignSelf: 'flex-start',
        justifyContent: 'center',
        alignItems: 'center',
    }
});
