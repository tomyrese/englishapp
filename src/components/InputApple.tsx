import React, { useState } from 'react';
import { StyleSheet, TextInput, TextInputProps, TouchableOpacity, View, Text } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';

interface InputAppleProps extends TextInputProps {
  isDark?: boolean;
  error?: string;
  leftElement?: React.ReactNode;
  rightElement?: React.ReactNode;
}

export const InputApple: React.FC<InputAppleProps> = ({
  isDark = false,
  error,
  leftElement,
  rightElement,
  style,
  value,
  onChangeText,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const handleClear = () => {
    if (onChangeText) {
      onChangeText('');
    }
  };

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.inputWrapper,
          isDark ? styles.wrapperDark : styles.wrapperLight,
          isFocused && styles.focusedBorder,
          error ? styles.errorBorder : null,
          style,
        ]}
      >
        {leftElement ? leftElement : null}
        <TextInput
          style={[styles.input, isDark ? styles.textDark : styles.textLight]}
          placeholderTextColor={isDark ? '#636366' : '#8E8E93'}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
        {rightElement ? (
          rightElement
        ) : value ? (
          <TouchableOpacity onPress={handleClear} style={styles.clearButton}>
            <View style={[styles.clearIcon, isDark ? styles.clearIconDark : styles.clearIconLight]}>
              <Text style={styles.clearText}>×</Text>
            </View>
          </TouchableOpacity>
        ) : null}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
    width: '100%',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    borderRadius: 14,
    borderWidth: 2,
    paddingHorizontal: 16,
  },
  wrapperLight: {
    backgroundColor: '#FFFFFF',
    borderColor: COLORS.borderLight,
  },
  wrapperDark: {
    backgroundColor: '#2C2C2E',
    borderColor: COLORS.borderDark,
  },
  focusedBorder: {
    borderColor: COLORS.duoBlue,
  },
  errorBorder: {
    borderColor: COLORS.duoRed,
  },
  input: {
    flex: 1,
    height: '100%',
    fontFamily: FONTS.medium,
    fontSize: 16,
    padding: 0,
  },
  textLight: {
    color: COLORS.textLight,
  },
  textDark: {
    color: COLORS.textDark,
  },
  clearButton: {
    padding: 4,
  },
  clearIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearIconLight: {
    backgroundColor: '#E5E5EA',
  },
  clearIconDark: {
    backgroundColor: '#3A3A3C',
  },
  clearText: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: 'bold',
    top: -1.5,
  },
  errorText: {
    color: COLORS.duoRed,
    fontSize: 12,
    marginTop: 4,
    fontFamily: FONTS.regular,
    marginLeft: 8,
  },
});
export default InputApple;
