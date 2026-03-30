import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Animated, Pressable, Platform, Dimensions, Modal as RNModal, KeyboardAvoidingView } from 'react-native';
import { useSettings } from '../../context/settings-context';
import { useDimensions } from '../../hooks/use-dimentions';

export default function Modal({ visible, onClose, children }) {
    const { colors } = useSettings();
    const { vw, vh } = useDimensions();

    // We maintain an internal state so the native Modal stays mounted 
    // just long enough for the slide-down animation to finish playing.
    const [isInternalVisible, setIsInternalVisible] = useState(visible);

    const slideAnim = useRef(new Animated.Value(Dimensions.get('window').height)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (visible) {
            setIsInternalVisible(true);
            Animated.parallel([
                Animated.spring(slideAnim, {
                    toValue: 0,
                    useNativeDriver: true,
                    bounciness: 4,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 0.5, // max backdrop opacity
                    duration: 300,
                    useNativeDriver: true,
                })
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: Dimensions.get('window').height,
                    duration: 250,
                    useNativeDriver: true,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: 200,
                    useNativeDriver: true,
                })
            ]).start(() => {
                setIsInternalVisible(false);
            });
        }
    }, [visible]);

    const handleClose = () => {
        if (onClose) onClose();
    };

    return (
        <RNModal
            transparent={true}
            visible={isInternalVisible}
            onRequestClose={handleClose}
            animationType="none" // Transitions are handled manually using Animated
        >
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : "height"}
            >
                {/* Dark Background Overlay */}
                <Pressable style={styles.backdropTouchable} onPress={handleClose}>
                    <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]} />
                </Pressable>

                {/* Slide-Up Bottom Sheet */}
                <Animated.View
                    style={[
                        styles.sheet,
                        {
                            backgroundColor: colors.surface,
                            paddingBottom: Platform.OS === 'ios' ? 4 * vh : 2 * vh,
                            paddingHorizontal: 5 * vw,
                            paddingTop: 3 * vh,
                            borderColor: colors.border,
                            borderTopWidth: 1,
                            borderLeftWidth: 1,
                            borderRightWidth: 1,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <View style={[styles.grabber, { backgroundColor: colors.border, marginBottom: 3 * vh }]} />
                    {children}
                </Animated.View>
            </KeyboardAvoidingView>
        </RNModal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'flex-end', // Aligns sheet to the bottom
    },
    backdropTouchable: {
        ...StyleSheet.absoluteFillObject,
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#000',
    },
    sheet: {
        width: '100%',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
    },
    grabber: {
        width: 40,
        height: 5,
        borderRadius: 3,
        alignSelf: 'center',
    }
});
