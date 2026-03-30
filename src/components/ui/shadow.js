import React from "react";
import { View, StyleSheet } from "react-native";
import { useSettings } from "../../context/settings-context";

export default function Shadow({ children, level = "low", radius = 12, style }) {
    const { isDark } = useSettings();

    const getShadowStyles = () => {
        // Native shadows based on level
        const shadowColor = "#000000";
        
        switch (level) {
            case "none":
                return {};
            case "low":
                return {
                    shadowColor,
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: isDark ? 0.3 : 0.05,
                    shadowRadius: 5,
                    elevation: 2,
                };
            case "high":
                return {
                    shadowColor,
                    shadowOffset: { width: 0, height: 8 },
                    shadowOpacity: isDark ? 0.5 : 0.15,
                    shadowRadius: 16,
                    elevation: 8,
                };
            case "medium":
            default:
                return {
                    shadowColor,
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: isDark ? 0.4 : 0.08,
                    shadowRadius: 10,
                    elevation: 4,
                };
        }
    };

    return (
        <View style={[styles.wrapper, getShadowStyles(), { borderRadius: radius }, style]}>
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        // Note: For iOS shadows to render, the wrapper cannot have overflow: "hidden"
        // Also, the child component inside the Shadow MUST have a background color for the shadow to form against.
        backgroundColor: 'transparent', 
    }
});
