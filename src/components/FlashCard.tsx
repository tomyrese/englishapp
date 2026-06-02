import React, { useRef, useState, useEffect } from 'react';
import { Animated, StyleSheet, Text, TouchableWithoutFeedback, View } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';
import AudioButton from './AudioButton';

interface FlashCardProps {
  word: string;
  phonetic: string;
  meaning: string;
  example: string;
  synonym?: string;
  antonym?: string;
  isFlipped?: boolean;
  partOfSpeech?: string;
}

export const FlashCard: React.FC<FlashCardProps> = ({
  word,
  phonetic,
  meaning,
  example,
  synonym,
  antonym,
  isFlipped = false,
  partOfSpeech,
}) => {
  const [flipped, setFlipped] = useState(isFlipped);
  const flipAnimation = useRef(new Animated.Value(1)).current; // Animates scaleX from 1 to 0 to 1

  useEffect(() => {
    // Reset flip when word changes
    setFlipped(false);
    flipAnimation.setValue(1);
  }, [word, flipAnimation]);

  const handleFlip = () => {
    const nextFlippedState = !flipped;
    
    // Snappy shrink to 0 width (midpoint)
    Animated.timing(flipAnimation, {
      toValue: 0,
      duration: 110,
      useNativeDriver: true,
    }).start(() => {
      // Toggle card face state exactly at the invisible midpoint
      setFlipped(nextFlippedState);
      // Snappy grow back to full 1 width
      Animated.timing(flipAnimation, {
        toValue: 1,
        duration: 110,
        useNativeDriver: true,
      }).start();
    });
  };

  const animatedStyle = {
    transform: [{ scaleX: flipAnimation }],
  };

  return (
    <View style={styles.cardContainer}>
      <TouchableWithoutFeedback onPress={handleFlip}>
        <View style={styles.touchArea}>
          <Animated.View style={[
            styles.card,
            flipped ? styles.backCard : styles.frontCard,
            animatedStyle
          ]}>
            <View style={styles.header}>
              <Text style={styles.hint}>TAP TO FLIP</Text>
            </View>

            {!flipped ? (
              /* FRONT CARD CONTENT */
              <View style={styles.center}>
                <Text style={styles.word}>{word}</Text>
                <Text style={styles.phonetic}>{phonetic}</Text>
                {partOfSpeech ? (
                  <View style={styles.posBadge}>
                    <Text style={styles.posText}>{partOfSpeech}</Text>
                  </View>
                ) : null}
              </View>
            ) : (
              /* BACK CARD CONTENT */
              <View style={styles.backContent}>
                <View style={styles.meaningSection}>
                  <Text style={styles.label}>MEANING</Text>
                  <Text style={styles.meaning}>{meaning}</Text>
                </View>

                <View style={styles.exampleSection}>
                  <Text style={styles.label}>EXAMPLE</Text>
                  <Text style={styles.example}>"{example}"</Text>
                </View>

                {synonym || antonym ? (
                  <View style={styles.relationsRow}>
                    {synonym && (
                      <View style={styles.relation}>
                        <Text style={styles.relLabel}>SYNONYM</Text>
                        <Text style={styles.relValue}>{synonym}</Text>
                      </View>
                    )}
                    {antonym && (
                      <View style={styles.relation}>
                        <Text style={styles.relLabel}>ANTONYM</Text>
                        <Text style={styles.relValue}>{antonym}</Text>
                      </View>
                    )}
                  </View>
                ) : null}
              </View>
            )}

            {/* Bottom spacing to balance header */}
            {!flipped ? <View style={styles.audioRowPlaceholder} /> : null}
          </Animated.View>
        </View>
      </TouchableWithoutFeedback>

      {/* Absolutely positioned AudioButton overlay that intercepts presses perfectly */}
      {!flipped && (
        <View style={styles.absoluteAudio}>
          <AudioButton text={word} size={54} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    width: '100%',
    height: 380,
    position: 'relative',
  },
  touchArea: {
    width: '100%',
    height: '100%',
  },
  absoluteAudio: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 999,
  },
  card: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 24,
    borderWidth: 3,
    padding: 24,
    justifyContent: 'space-between',
    shadowColor: COLORS.shadowColor,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  frontCard: {
    backgroundColor: '#FFFFFF',
    borderColor: COLORS.borderLight,
  },
  backCard: {
    backgroundColor: '#F9F9FB',
    borderColor: COLORS.duoBlue,
  },
  header: {
    alignItems: 'center',
  },
  hint: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    color: '#AEAEB2',
    letterSpacing: 1.5,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  word: {
    fontFamily: FONTS.extraBold,
    fontSize: 36,
    color: COLORS.textLight,
    textAlign: 'center',
  },
  phonetic: {
    fontFamily: FONTS.medium,
    fontSize: 18,
    color: COLORS.duoBlue,
    marginTop: 8,
  },
  audioRowPlaceholder: {
    height: 54,
    marginBottom: 8,
  },
  backContent: {
    flex: 1,
    justifyContent: 'center',
  },
  meaningSection: {
    marginBottom: 20,
  },
  label: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: '#8E8E93',
    letterSpacing: 1,
    marginBottom: 4,
  },
  meaning: {
    fontFamily: FONTS.bold,
    fontSize: 22,
    color: COLORS.duoGreen,
  },
  exampleSection: {
    marginBottom: 20,
  },
  example: {
    fontFamily: FONTS.medium,
    fontSize: 15,
    color: '#484848',
    fontStyle: 'italic',
    lineHeight: 22,
  },
  relationsRow: {
    flexDirection: 'row',
    borderTopWidth: 1.5,
    borderColor: '#E5E5EA',
    paddingTop: 16,
    gap: 16,
  },
  relation: {
    flex: 1,
  },
  relLabel: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    color: '#8E8E93',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  relValue: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: '#1C1C1E',
  },
  posBadge: {
    backgroundColor: '#FFE8E8',
    borderColor: COLORS.duoRed,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
    marginTop: 10,
  },
  posText: {
    color: COLORS.duoRed,
    fontFamily: FONTS.bold,
    fontSize: 11,
    textTransform: 'uppercase',
  },
});

export default FlashCard;
