import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { useSettings } from '../../context/settings-context';
import { useDimensions } from '../../hooks/use-dimentions';
import StyledText from './styled-text';
import Container from './container';
import Icon from './icon';

export default function RadioButton({ options, value, onChange, variant = "surface", style }) {
    const { colors } = useSettings();
    const { vw, vh } = useDimensions();

    const variants = {
        primary: { color: colors.primary, backgroundColor: colors.surface, shadowLevel: "medium" },
        secondary: { color: colors.secondary, backgroundColor: colors.background, shadowLevel: "none" },
        outline: { color: colors.outline, backgroundColor: colors.outlineFaded, shadowLevel: "low" },
        surface: { color: colors.surface, backgroundColor: colors.surfaceFaded, shadowLevel: "low" },
    }


    return (
        <Container radius={14} padding={1 * vw} shadowLevel={variants[variant].shadowLevel} backgroundColor={variants[variant].backgroundColor} style={[styles.container, style]}>
            {options.map((option) => {
                const { icon, label, color = "text" } = option;
                const isSelected = value === (label || option);
                return (
                    <Pressable
                        key={label || option}
                        style={styles.buttonWrapper}
                        onPress={() => onChange(label || option)}
                    >
                        <View style={[
                            styles.buttonInner,
                            {
                                backgroundColor: isSelected ? colors.accentFaded : 'transparent',
                                paddingVertical: 1.2 * vh,
                                paddingHorizontal: 1.5 * vw,
                            }
                        ]}>
                            {icon && <Icon name={icon} size={6} color={colors[color]} />}
                            <StyledText variant="md">{label || option}</StyledText>
                        </View>
                    </Pressable>
                );
            })}
        </Container>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
    },
    buttonWrapper: {
        flex: 1,
    },
    buttonInner: {
        borderRadius: 12,
        flexDirection: 'row',
        gap: 8,
        justifyContent: 'center',
        alignItems: 'center',
    }
});
