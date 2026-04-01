import React, { useState } from "react";
import { View, StyleSheet, KeyboardAvoidingView, ScrollView, Platform } from "react-native";
import { useSettings } from "../../context/settings-context";
import { useDimensions } from "../../hooks/use-dimentions";

export default function ScreenContainer({
  children,
  style,
  disablePadding = false,
  scrollable = false,
  useKeyboard = false,
  calculateOffset = false,
  keyboardOffset = 0,
}) {
  const { colors } = useSettings();
  const { vw, vh, height: vh100 } = useDimensions();
  const padding = disablePadding ? 0 : 4 * vw;

  const [measuredHeight, setMeasuredHeight] = useState(keyboardOffset);
  const content = <View style={[styles.container, { padding, gap: 3 * vh }, style]}>{children}</View>;

  const BaseView = scrollable ? ScrollView : View;
  const viewProps = scrollable
    ? { contentContainerStyle: { flexGrow: 1 }, keyboardShouldPersistTaps: "handled" }
    : { style: { flex: 1 } };

  const interior = (
    <BaseView {...viewProps} showsVerticalScrollIndicator={false}>
      {content}
    </BaseView>
  );

  const handleLayout = (event) => {
    if (!calculateOffset) return;
    const { height } = event.nativeEvent.layout;
    if (height !== measuredHeight) {
      setMeasuredHeight(vh100 - height);
    }
  };
  return (
    <View onLayout={handleLayout} style={[styles.safeArea, { backgroundColor: colors.background }]}>
      {useKeyboard ? (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={measuredHeight}
        >
          {interior}
        </KeyboardAvoidingView>
      ) : (
        interior
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1 },
});
