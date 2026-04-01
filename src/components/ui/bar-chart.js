import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import StyledText from './styled-text';

export default function BarChart({ data, height = 200 }) {
  const maxVal = Math.max(...data.map(d => d.value), 0);

  const getColor = (val) => {
    if (val === 0) return '#3a3a3a';
    const ratio = maxVal > 0 ? val / maxVal : 0;
    const hue = Math.floor(ratio * 120);
    return `hsl(${hue}, 80%, 45%)`;
  };

  return (
    <View style={[styles.container, { height }]}>
      {data.map((item, index) => {
        const barHeightPercent = maxVal > 0 ? (item.value / maxVal) * 100 : 0;

        return (
          <AnimatedBar
            key={index}
            value={item.value}
            label={item.label}
            targetHeightPercent={barHeightPercent}
            color={getColor(item.value)}
          />
        );
      })}
    </View>
  );
}

const AnimatedBar = ({ value, label, targetHeightPercent, color }) => {
  const animatedHeight = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animatedHeight, {
      toValue: targetHeightPercent,
      duration: 600,
      useNativeDriver: false,
    }).start();
  }, [targetHeightPercent]);

  return (
    <View style={styles.barColumn}>
      {value > 0 && <StyledText size="xs" color="subtext">{value}</StyledText>}
      <View style={styles.barTrack}>
        <Animated.View
          style={[
            styles.barFill,
            {
              height: animatedHeight.interpolate({
                inputRange: [0, 100],
                outputRange: ['0%', '100%'],
              }),
              backgroundColor: color
            }
          ]}
        />
      </View>
      <StyledText size="xs" color="subtext">{label}</StyledText>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  barColumn: {
    alignItems: 'center',
    flex: 1,
    height: '100%',
    justifyContent: 'flex-end',
    gap: 4
  },
  barTrack: {
    flex: 1,
    width: '60%',
    maxWidth: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 6,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: { width: '100%', },

});
