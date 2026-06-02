import React, { useRef } from 'react';
import { StyleSheet, Text, TouchableWithoutFeedback, Animated, ViewStyle, TextStyle, View, Platform } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';

interface ButtonAppleProps {
  title: string;
  onPress: () => void;
  variant?: 'green' | 'blue' | 'red' | 'orange' | 'secondary';
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const ButtonApple: React.FC<ButtonAppleProps> = ({
  title,
  onPress,
  variant = 'green',
  disabled = false,
  style,
  textStyle,
}) => {
  const scaleValue = useRef(new Animated.Value(1)).current;

  // Premium liquid glass translucent background colors
  let backgroundColor = Platform.OS === 'android' ? COLORS.duoGreen : 'rgba(88, 204, 2, 0.88)';
  let shadowColor = COLORS.duoGreen;
  let textColor = '#FFFFFF';

  if (variant === 'blue') {
    backgroundColor = Platform.OS === 'android' ? COLORS.duoBlue : 'rgba(28, 176, 246, 0.88)';
    shadowColor = COLORS.duoBlue;
  } else if (variant === 'red') {
    backgroundColor = Platform.OS === 'android' ? COLORS.duoRed : 'rgba(255, 75, 75, 0.88)';
    shadowColor = COLORS.duoRed;
  } else if (variant === 'orange') {
    backgroundColor = Platform.OS === 'android' ? COLORS.duoOrange : 'rgba(255, 150, 0, 0.88)';
    shadowColor = COLORS.duoOrange;
  } else if (variant === 'secondary') {
    backgroundColor = Platform.OS === 'android' ? '#F2F2F7' : 'rgba(242, 242, 247, 0.8)';
    shadowColor = '#8E8E93';
    textColor = '#1C1C1E';
  }

  if (disabled) {
    backgroundColor = Platform.OS === 'android' ? '#E5E5EA' : 'rgba(229, 229, 234, 0.6)';
    shadowColor = 'transparent';
    textColor = '#AEAEB2';
  }

  const handlePressIn = () => {
    if (!disabled) {
      Animated.spring(scaleValue, {
        toValue: 0.95,
        friction: 5,
        tension: 40,
        useNativeDriver: true,
      }).start();
    }
  };

  const handlePressOut = () => {
    if (!disabled) {
      Animated.spring(scaleValue, {
        toValue: 1,
        friction: 5,
        tension: 40,
        useNativeDriver: true,
      }).start();
    }
  };

  return (
    <TouchableWithoutFeedback
      onPress={disabled ? undefined : onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View
        style={[
          styles.button,
          {
            backgroundColor,
            shadowColor,
            transform: [{ scale: scaleValue }],
            borderColor: variant === 'secondary' 
              ? 'rgba(0, 0, 0, 0.05)' 
              : (Platform.OS === 'android' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.6)'),
            elevation: Platform.OS === 'android' ? 2 : 3,
          },
          style,
        ]}
      >
        <Text style={[styles.text, { color: textColor }, textStyle]}>
          {title}
        </Text>
      </Animated.View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  button: {
    height: 50,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    marginVertical: 6,
    // iOS Liquid glass glow shadow properties
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 3,
  },
  text: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    letterSpacing: 1,
  },
});

export default ButtonApple;
