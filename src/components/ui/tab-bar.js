import React from 'react';
import { View, Pressable, StyleSheet, Platform } from 'react-native';
import { useSettings } from '../../context/settings-context';
import StyledText from './styled-text';
import Icon from './icon';
import Shadow from './shadow';
import { useDimensions } from '../../hooks/use-dimentions';

export default function TabBar({ state, descriptors, navigation }) {
    const { colors } = useSettings();
    const { vh } = useDimensions();

    const getIconName = (name) => {
        if (name === "Home") return "home";
        if (name === "Words") return "open_book";
        if (name === "Settings") return "settings";
        return "list_alt_add";
    };

    return (
        <View style={styles.shadowWrapper}>
            <Shadow level="high" radius={24}>
                <View style={[
                    styles.container, 
                    { 
                        backgroundColor: colors.surface,
                        paddingBottom: Platform.OS === 'ios' ? 3 * vh : 2 * vh,
                        paddingTop: 1.5 * vh,
                        borderTopLeftRadius: 24,
                        borderTopRightRadius: 24,
                    }
                ]}>
                    {state.routes.map((route, index) => {
                        const { options } = descriptors[route.key];
                        const label = options.tabBarLabel !== undefined
                            ? options.tabBarLabel
                            : options.title !== undefined
                            ? options.title
                            : route.name;

                        // Hide screens from mapping into the tab bar explicitly
                        if (route.name === "AddWord" || route.name === "Practice") return null;

                        const isFocused = state.index === index;

                        const onPress = () => {
                            const event = navigation.emit({
                                type: 'tabPress',
                                target: route.key,
                                canPreventDefault: true,
                            });

                            if (!isFocused && !event.defaultPrevented) {
                                navigation.navigate(route.name, route.params);
                            }
                        };

                        return (
                            <Pressable
                                key={route.key}
                                accessibilityRole="button"
                                accessibilityState={isFocused ? { selected: true } : {}}
                                accessibilityLabel={options.tabBarAccessibilityLabel}
                                testID={options.tabBarTestID}
                                onPress={onPress}
                                style={styles.tab}
                            >
                                <View style={[styles.tabContent, isFocused && { backgroundColor: colors.accentFaded || '#FAD7A0' }]}>
                                    <Icon 
                                        name={getIconName(route.name)} 
                                        size={6} 
                                        style={{ tintColor: isFocused ? colors.text : colors.subtext, marginBottom: 4 }} 
                                    />
                                    <StyledText 
                                        variant="caption" 
                                        color={isFocused ? colors.text : colors.subtext}
                                        style={{ fontWeight: isFocused ? 'bold' : '500' }}
                                    >
                                        {label}
                                    </StyledText>
                                </View>
                            </Pressable>
                        );
                    })}
                </View>
            </Shadow>
        </View>
    );
}

const styles = StyleSheet.create({
    shadowWrapper: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        elevation: 10,
        zIndex: 10,
        backgroundColor: 'transparent',
    },
    container: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    tab: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tabContent: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
        paddingHorizontal: 20,
        borderRadius: 16,
    }
});
