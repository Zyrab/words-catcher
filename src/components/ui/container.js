import React from 'react';
import { View, StyleSheet } from 'react-native';
import Shadow from './shadow';
import { useSettings } from '../../context/settings-context';
import { useDimensions } from '../../hooks/use-dimentions';

export default function Container({
    children,
    items = "center",
    radius = 12,
    padding,
    gap,
    backgroundColor,
    shadowLevel = "medium",
    style
}) {
    const { colors } = useSettings();
    const { vw } = useDimensions();

    const actualPadding = padding !== undefined ? padding : 5 * vw; // default padding around 20px
    const actualGap = gap !== undefined ? gap : 5 * vw;
    const actualBg = backgroundColor || colors.surface;

    return (
        <Shadow level={shadowLevel} radius={radius}>
            <View
                style={[
                    styles.base,
                    {
                        borderRadius: radius,
                        padding: actualPadding,
                        gap: actualGap,
                        backgroundColor: actualBg,
                        alignItems: items,
                    },
                    style
                ]}
            >
                {children}
            </View>
        </Shadow>
    );
}

const styles = StyleSheet.create({
    base: {
        width: '100%',
    },

});
