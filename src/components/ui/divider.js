import React from 'react';
import { View } from 'react-native';
import { useSettings } from '../../context/settings-context';

export default function Divider({ style }) {
    const { colors } = useSettings();

    return (
        <View 
            style={[
                { 
                    height: 1, 
                    backgroundColor: colors.border,
                    width: '100%',
                    // Flex gap automatically handles layout spacing. No margins needed.
                }, 
                style
            ]} 
        />
    );
}
