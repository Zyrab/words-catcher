import React from "react";
import { View, Pressable, StyleSheet } from "react-native";
import { useSettings } from "../../context/settings-context";
import { useDimensions } from "../../hooks/use-dimentions";
import StyledText from "./styled-text";
import Container from "./container";
import Icon from "./icon";

export default function RadioButton({ options, value, onChange, size = "md", variant = "surface", style }) {
  const { colors } = useSettings();
  const { vw, vh } = useDimensions();

  const variants = {
    primary: { color: colors.primary, backgroundColor: colors.surface, selectedColor: colors.accentFaded, border: "medium" },
    secondary: { color: colors.secondary, backgroundColor: "transparent", selectedColor: colors.background, border: "small" },
    outline: { color: colors.outline, backgroundColor: colors.outlineFaded, selectedColor: colors.accentFaded, border: "small" },
    surface: { color: colors.surface, backgroundColor: colors.surfaceFaded, selectedColor: colors.accentFaded, border: "small" },
  };

  const sizes = {
    sm: { containerPadding: 0.4 * vw, paddingVertical: 0.6 * vh, paddingHorizontal: 1.5 * vw, fontSize: "sm", iconSize: 4 },
    md: { containerPadding: 0.6 * vw, paddingVertical: 0.8 * vh, paddingHorizontal: 1.5 * vw, fontSize: "md", iconSize: 5 },
    lg: { containerPadding: 1 * vw, paddingVertical: 1 * vh, paddingHorizontal: 1.5 * vw, fontSize: "lg", iconSize: 6 },
  };

  return (
    <Container
      radius={14}
      padding={sizes[size].containerPadding}
      gap={0}
      border={variants[variant].border}
      backgroundColor={variants[variant].backgroundColor}
      style={[styles.container, style]}
    >
      {options.map((option, index) => {
        const isObject = typeof option === "object" && option !== null;
        const optionValue = isObject ? (option.value ?? option.label ?? index) : option;
        const optionLabel = isObject ? (option.label ?? option.value ?? optionValue) : option;
        const { icon, color = "text" } = isObject ? option : {};

        const isSelected = value === optionValue;

        return (
          <Pressable key={optionValue} style={styles.buttonWrapper} onPress={() => onChange(optionValue)} hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}>
            <View
              style={[
                {
                  backgroundColor: isSelected ? variants[variant].selectedColor : "transparent",
                  paddingVertical: sizes[size].paddingVertical,
                  paddingHorizontal: sizes[size].paddingHorizontal,
                },
                styles.buttonInner,
              ]}
            >
              {icon && <Icon name={icon} size={sizes[size].iconSize} color={colors[color]} />}
              <StyledText size={sizes[size].fontSize}>{optionLabel}</StyledText>
            </View>
          </Pressable>
        );
      })}
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
  },
  buttonWrapper: {
    overflow: "hidden",
    borderRadius: 12,
    flex: 1,
  },
  buttonInner: {
    borderRadius: 12,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    alignItems: "center",
  },
});
