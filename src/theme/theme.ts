import { Platform } from 'react-native';

export const COLORS = {
  duoGreen: '#58CC02',
  duoBlue: '#1CB0F6',
  duoRed: '#FF4B4B',
  duoOrange: '#FF9600',
  bgLight: '#F5F7FA', // Soft ice-blue glass background
  bgDark: '#0D0E12',   // Premium dark deep background
  cardLight: 'rgba(255, 255, 255, 0.85)',
  cardDark: 'rgba(30, 31, 37, 0.8)',
  textLight: '#1D1D1F',  // Apple slate gray
  textDark: '#F5F5F7',   // Apple light gray
  textSecondaryLight: '#86868B',
  textSecondaryDark: '#86868B',
  borderLight: 'rgba(255, 255, 255, 0.7)',
  borderDark: 'rgba(255, 255, 255, 0.1)',
  shadowColor: '#1CB0F6',
};

export const FONTS = {
  regular: 'Nunito-Regular',
  medium: 'Nunito-Medium',
  bold: 'Nunito-Bold',
  extraBold: 'Nunito-ExtraBold',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const GLASS_STYLE = {
  light: {
    backgroundColor: Platform.OS === 'android' ? '#FFFFFF' : 'rgba(255, 255, 255, 0.78)',
    borderColor: Platform.OS === 'android' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.9)',
    borderWidth: 1.5,
    borderRadius: 22,
    shadowColor: '#1CB0F6', // Glowing blue shadow
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: Platform.OS === 'android' ? 2 : 5,
  },
  dark: {
    backgroundColor: Platform.OS === 'android' ? '#191B1F' : 'rgba(25, 27, 31, 0.75)',
    borderColor: Platform.OS === 'android' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1.5,
    borderRadius: 22,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: Platform.OS === 'android' ? 2 : 5,
  }
};


