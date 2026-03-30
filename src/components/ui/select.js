import React, { useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { useSettings } from '../../context/settings-context';
import Input from './input';
import Modal from './modal';
import StyledText from './styled-text';
import Divider from './divider';

export default function Select({ label, value, options, onSelect }) {
    const [isModalVisible, setModalVisible] = useState(false);
    const { colors } = useSettings();

    const selectedOption = options.find(opt => opt.value === value) || { label: '' };

    return (
        <>
            <Pressable onPress={() => setModalVisible(true)}>
                <View pointerEvents="none">
                    <Input 
                        label={label}
                        value={selectedOption.label}
                        editable={false}
                    />
                </View>
            </Pressable>
            
            <Modal visible={isModalVisible} onClose={() => setModalVisible(false)}>
                <StyledText variant="h3" style={{ marginBottom: 16 }}>{label}</StyledText>
                {options.map((opt, index) => (
                    <React.Fragment key={opt.value}>
                        <Pressable 
                            style={styles.option}
                            onPress={() => {
                                onSelect(opt.value);
                                setModalVisible(false);
                            }}
                        >
                            <StyledText 
                                variant="body" 
                                color={value === opt.value ? colors.accent : colors.text}
                                style={{ fontWeight: value === opt.value ? 'bold' : 'normal' }}
                            >
                                {opt.label}
                            </StyledText>
                        </Pressable>
                        {index < options.length - 1 && <Divider />}
                    </React.Fragment>
                ))}
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    option: {
        paddingVertical: 16,
    }
});
