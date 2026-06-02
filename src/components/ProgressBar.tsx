import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, ViewStyle, Text } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';

interface ProgressBarProps {
  progress: number; // 0 to 1
  color?: string;
  height?: number;
  showText?: boolean;
  style?: ViewStyle;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  color = COLORS.duoGreen,
  height = 14,
  showText = false,
  style,
}) => {
  const animatedWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(animatedWidth, {
      toValue: Math.max(0, Math.min(1, progress)),
      useNativeDriver: false, // width cannot use native driver
      friction: 8,
      tension: 40,
    }).start();
  }, [progress, animatedWidth]);

  const widthInterpolate = animatedWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.container, style]}>
      <View style={[styles.track, { height, borderRadius: height / 2 }]}>
        <Animated.View
          style={[
            styles.fill,
            {
              backgroundColor: color,
              width: widthInterpolate,
              borderRadius: height / 2,
            },
          ]}
        >
          {/* Top highlight for Duolingo glass effect */}
          <View style={styles.highlight} />
        </Animated.View>
      </View>
      {showText && (
        <Text style={styles.text}>
          {Math.round(progress * 100)}%
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  track: {
    flex: 1,
    backgroundColor: '#E5E5EA',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    position: 'relative',
  },
  highlight: {
    position: 'absolute',
    top: 2,
    left: 4,
    right: 4,
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    borderRadius: 1.5,
  },
  text: {
    marginLeft: 10,
    fontSize: 12,
    fontFamily: FONTS.bold,
    color: '#8E8E93',
    width: 36,
    textAlign: 'right',
  },
});
export default ProgressBar;
