import React, { useEffect, useRef } from "react";
import { View, Animated, StyleSheet } from "react-native";
import { useSettings } from "../../context/settings-context";
import StyledText from "./styled-text";

export default function ProgressBar({ progress = 0, variant = "accent", height = 8, showPercent = true, style }) {
  const { colors } = useSettings();
  const fillAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fillAnim, {
      toValue: progress,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  const variants = {
    accent: { fill: colors.accent, track: colors.accentOpac, text: "subtext" },
    success: { fill: colors.success, track: colors.successFaded, text: "text" },
  };

  const width = fillAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ["0%", "100%"],
    extrapolate: "clamp",
  });

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.track,
          { height, backgroundColor: variants[variant].track, borderRadius: height / 2, overflow: "hidden" },
          style,
        ]}
      >
        <Animated.View
          style={[
            styles.fill,
            {
              width,
              backgroundColor: variants[variant].fill,
            },
          ]}
        />
      </View>
      {showPercent && <StyledText color={variants[variant].text}>{progress}%</StyledText>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%", flexDirection: "row", alignItems: "center", gap: 16, paddingHorizontal: 12 },
  track: { flex: 1 },
  fill: { height: "100%" },
});
