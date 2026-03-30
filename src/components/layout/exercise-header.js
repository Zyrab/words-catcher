import React from 'react';
import { View, StyleSheet, Pressable } from "react-native";
import { useSettings } from "../../context/settings-context";
import StyledText from "../ui/styled-text";
import Icon from "../ui/icon";

export default function ExerciseHeader({ current, total, onQuit }) {
    const { colors } = useSettings();
    const dots = Array.from({ length: total });

    return (
        <View style={styles.container}>
            <Pressable onPress={onQuit} style={styles.closeButton}>
                <Icon name="close" size={6} color={colors.subtext} />
            </Pressable>

            <View style={styles.progressTrack}>
                {dots.map((_, index) => (
                    <View 
                        key={index} 
                        style={[
                            styles.dot, 
                            { backgroundColor: index < current ? colors.accent : colors.border }
                        ]} 
                    />
                ))}
            </View>

            <StyledText variant="md" color="text" style={{ fontWeight: 'bold' }}>
                {String(current).padStart(2, "0")}/{total}
            </StyledText>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: "transparent",
    },
    closeButton: { marginRight: 15 },
    progressTrack: {
        flex: 1,
        flexDirection: "row",
        justifyContent: "space-between",
        marginRight: 15,
    },
    dot: { height: 6, flex: 1, marginHorizontal: 2, borderRadius: 3 },
});
