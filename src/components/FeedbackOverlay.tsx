import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';
import ButtonApple from './ButtonApple';

interface FeedbackOverlayProps {
  isVisible: boolean;
  isCorrect: boolean;
  explanation: string;
  onContinue: () => void;
  title?: string;
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export const FeedbackOverlay: React.FC<FeedbackOverlayProps> = ({
  isVisible,
  isCorrect,
  explanation,
  onContinue,
  title,
}) => {
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;

  useEffect(() => {
    if (isVisible) {
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: SCREEN_HEIGHT,
        duration: 250,
        useNativeDriver: true,
      }).start();
    }
  }, [isVisible, slideAnim]);

  if (!isVisible) return null;

  const accentColor = isCorrect ? COLORS.duoGreen : COLORS.duoRed;
  const bgColor = isCorrect ? '#EBFCE5' : '#FFE8E8';
  const displayTitle = title || (isCorrect ? 'Tuyệt vời! Chính xác' : 'Chưa đúng rồi');
  const icon = isCorrect ? '✔️' : '❌';

  return (
    <View style={styles.outerContainer}>
      <Animated.View
        style={[
          styles.container,
          {
            backgroundColor: bgColor,
            transform: [{ translateY: slideAnim }],
            borderColor: accentColor,
          },
        ]}
      >
        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={[styles.icon, { color: accentColor }]}>{icon}</Text>
            <Text style={[styles.title, { color: accentColor }]}>{displayTitle}</Text>
          </View>
          
          <Text style={styles.explanation}>
            {explanation || 'Hãy cố gắng rèn luyện thêm để nắm vững kiến thức này nhé.'}
          </Text>

          <ButtonApple
            title="TIẾP TỤC"
            variant={isCorrect ? 'green' : 'red'}
            onPress={onContinue}
            style={styles.button}
          />
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    top: 0,
    backgroundColor: 'rgba(0,0,0,0.15)',
    justifyContent: 'flex-end',
    zIndex: 999,
  },
  container: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 4,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
    shadowColor: COLORS.shadowColor,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
  },
  content: {
    width: '100%',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  icon: {
    fontSize: 22,
    marginRight: 10,
  },
  title: {
    fontFamily: FONTS.extraBold,
    fontSize: 20,
    letterSpacing: 0.2,
  },
  explanation: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: '#3A3A3C',
    lineHeight: 20,
    marginBottom: 20,
  },
  button: {
    marginTop: 6,
  },
});
export default FeedbackOverlay;
