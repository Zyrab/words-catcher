import React from "react";
import { View, StyleSheet } from "react-native";
import { useSettings } from "../../context/settings-context";
import { useDimensions } from "../../hooks/use-dimentions";

export default function Container({
  children,
  items = "center",
  radius = 12,
  padding,
  gap,
  backgroundColor,
  border = "medium",
  style,
}) {
  const { colors } = useSettings();
  const { vw } = useDimensions();

  const actualPadding = padding !== undefined ? padding : 5 * vw;
  const actualGap = gap !== undefined ? gap : 5 * vw;
  const actualBg = backgroundColor || colors.surface;
  const borders = { none: 0, small: 0.3, medium: 0.5, big: 1 };

  return (
    <View
      style={[
        styles.base,
        {
          borderRadius: radius,
          borderWidth: borders[border],
          borderColor: colors.border,
          padding: actualPadding,
          gap: actualGap,
          backgroundColor: actualBg,
          alignItems: items,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { width: "100%" },
});
