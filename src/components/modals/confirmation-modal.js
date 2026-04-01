import React from "react";
import { View, StyleSheet } from "react-native";
import Modal from "../ui/modal";
import StyledText from "../ui/styled-text";
import Button from "../ui/button";
import Icon from "../ui/icon";
import { useSettings } from "../../context/settings-context";

export default function ConfirmationModal({
  visible,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel,
  cancelLabel,
  icon = "warning",
  confirmVariant = "error"
}) {
  const { colors } = useSettings();

  return (
    <Modal visible={visible} onClose={onClose}>
      <View style={styles.content}>
        <View style={[styles.iconWrapper, { backgroundColor: colors[confirmVariant + "Opac"] || colors.accentOpac }]}>
          <Icon name={icon} size={10} color={colors[confirmVariant] || colors.accent} />
        </View>

        <StyledText size="xl" style={styles.title}>{title}</StyledText>
        <StyledText size="md" color="subtext" style={styles.message}>{message}</StyledText>

        <View style={styles.buttonRow}>
          <Button
            label={cancelLabel || "Cancel"}
            variant="secondary"
            size="md"
            style={{ flex: 1 }}
            onPress={onClose}
          />
          <Button
            label={confirmLabel || "Confirm"}
            variant={confirmVariant}
            size="md"
            style={{ flex: 1 }}
            onPress={onConfirm}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: "center",
    paddingBottom: 20,
  },
  iconWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  message: {
    textAlign: "center",
    marginBottom: 30,
    paddingHorizontal: 10,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 15,
    width: "100%",
  },
});
