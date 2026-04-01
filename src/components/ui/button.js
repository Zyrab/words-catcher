import { Pressable, View, StyleSheet, ActivityIndicator } from "react-native";
import { useSettings } from "../../context/settings-context";
import { useDimensions } from "../../hooks/use-dimentions";
import StyledText from "./styled-text";
import Icon from "./icon";

export default function Button({
  label,
  variant = "primary",
  size = "md",
  onPress,
  disabled = false,
  loading = false,
  leftIcon,
  rightIcon,
  style,
}) {
  const { colors } = useSettings();
  const { vw, vh } = useDimensions();

  const getVariantColors = () => {
    if (disabled) return { bg: colors.surface, text: colors.subtext, border: colors.border };
    switch (variant) {
      case "secondary":
        return { bg: colors.surface, text: colors.text, border: colors.border };
      case "ghost":
        return { bg: "transparent", text: colors.text, border: "transparent" };
      case "outline":
        return { bg: "transparent", text: colors.accent, border: colors.accent };
      case "primary":
      default:
        return { bg: colors.accent, text: colors.background, border: colors.accent };
    }
  };

  const sizes = {
    sm: { py: 1 * vh, px: 3 * vw, textVariant: "xs", radius: 8, iconSize: 4 },
    md: { py: 1.4 * vh, px: 4 * vw, textVariant: "sm", radius: 12, iconSize: 5 },
    lg: { py: 2.2 * vh, px: 6 * vw, textVariant: "md", radius: 16, iconSize: 6 },
  };

  const vColors = getVariantColors();
  const metrics = sizes[size];
  const innerContent = (
    <View
      style={[
        styles.inner,
        {
          backgroundColor: variant === "outline" ? colors.background : vColors.bg,
          borderColor: vColors.border,
          borderWidth: variant === "outline" ? 2 : 1,
          paddingVertical: metrics.py,
          paddingHorizontal: metrics.px,
          borderRadius: metrics.radius,
          gap: 2 * vw,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={vColors.text} />
      ) : (
        <>
          {leftIcon && <Icon name={leftIcon} size={metrics.iconSize} color={vColors.text} />}
          {label && (
            <StyledText size={metrics.textVariant} color={vColors.text} style={{ fontWeight: "bold" }}>
              {label}
            </StyledText>
          )}
          {rightIcon && <Icon name={rightIcon} size={metrics.iconSize} color={vColors.text} />}
        </>
      )}
    </View>
  );

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
      style={({ pressed }) => [styles.container, { opacity: pressed ? 0.7 : 1 }, style]}
    >
      {innerContent}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: "stretch",
  },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center", // Center align text/icons
  },
});
