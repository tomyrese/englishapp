import React from 'react';
import { StyleSheet, View, ViewProps } from 'react-native';
import { COLORS, GLASS_STYLE } from '../theme/theme';

interface CardAppleProps extends ViewProps {
  isDark?: boolean;
  elevation?: number;
}

export const CardApple: React.FC<CardAppleProps> = ({ 
  children, 
  style, 
  isDark = false, 
  elevation = 1, 
  ...props 
}) => {
  return (
    <View 
      style={[
        isDark ? GLASS_STYLE.dark : GLASS_STYLE.light,
        style
      ]} 
      {...props}
    >
      {children}
    </View>
  );
};

export default CardApple;
