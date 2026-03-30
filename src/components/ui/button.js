import React, { useState } from 'react';
import { Pressable, View, StyleSheet, ActivityIndicator } from 'react-native';
import { useSettings } from '../../context/settings-context';
import { useDimensions } from '../../hooks/use-dimentions';
import StyledText from './styled-text';
import Shadow from './shadow';
import Icon from './icon';

export default function Button({
    label,
    variant = 'primary',
    size = 'md',
    onPress,
    disabled = false,
    loading = false,
    leftIcon,
    rightIcon,
    style
}) {
    const { colors } = useSettings();
    const { vw, vh } = useDimensions();
    const [isPressed, setIsPressed] = useState(false);

    const getVariantColors = () => {
        if (disabled) return { bg: colors.surface, text: colors.subtext, border: colors.border };
        switch (variant) {
            case 'secondary': return { bg: colors.surface, text: colors.text, border: colors.border };
            case 'outline': return { bg: 'transparent', text: colors.accent, border: colors.accent };
            case 'primary':
            default: return { bg: colors.accent, text: colors.background, border: colors.accent };
        }
    };

    const getSizeMetrics = () => {
        switch (size) {
            case 'sm': return { py: 1 * vh, px: 3 * vw, textVariant: 'xs', shadowLevel: 'low', radius: 8, iconSize: 4 };
            case 'lg': return { py: 2.2 * vh, px: 6 * vw, textVariant: 'md', shadowLevel: 'high', radius: 16, iconSize: 6 };
            case 'md':
            default: return { py: 1.4 * vh, px: 4 * vw, textVariant: 'sm', shadowLevel: 'medium', radius: 12, iconSize: 5 };
        }
    };

    const vColors = getVariantColors();
    const metrics = getSizeMetrics();

    const innerContent = (
        <View style={[
            styles.inner,
            {
                backgroundColor: variant === 'outline' ? colors.background : vColors.bg,
                borderColor: vColors.border,
                borderWidth: variant === 'outline' ? 2 : 1, // Outline gets thicker border
                paddingVertical: metrics.py,
                paddingHorizontal: metrics.px,
                borderRadius: metrics.radius,
                gap: 2 * vw, // spacing between icon and text
            },
            style
        ]}>
            {loading ? (
                <ActivityIndicator color={vColors.text} />
            ) : (
                <>
                    {leftIcon && <Icon name={leftIcon} size={metrics.iconSize} color={vColors.text} />}
                    {label && <StyledText variant={metrics.textVariant} color={vColors.text} style={{ fontWeight: 'bold' }}>
                        {label}
                    </StyledText>}
                    {rightIcon && <Icon name={rightIcon} size={metrics.iconSize} color={vColors.text} />}
                </>
            )}
        </View>
    );

    const shouldHaveShadow = variant === 'primary' && !disabled;

    const wrapWithShadow = (content) => {
        if (!shouldHaveShadow) return content;
        return (
            <Shadow level={metrics.shadowLevel} isPressed={isPressed} radius={metrics.radius}>
                {content}
            </Shadow>
        );
    };

    return (
        <Pressable
            onPress={onPress}
            disabled={disabled || loading}
            onPressIn={() => setIsPressed(true)}
            onPressOut={() => setIsPressed(false)}
            style={({ pressed }) => [
                styles.container,
                { opacity: (pressed && !shouldHaveShadow) ? 0.7 : 1 }
            ]}
        >
            {wrapWithShadow(innerContent)}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        alignSelf: 'stretch',
    },
    inner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center', // Center align text/icons
    }
});
