import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';

interface DifficultyPillsProps {
  difficulty: number; // 1 to 5
  style?: ViewStyle;
}

export const DifficultyPills: React.FC<DifficultyPillsProps> = ({ difficulty, style }) => {
  let label = 'Easy';
  let color = COLORS.duoGreen;

  if (difficulty === 2) {
    label = 'Medium';
    color = COLORS.duoBlue;
  } else if (difficulty === 3) {
    label = 'Hard';
    color = COLORS.duoOrange;
  } else if (difficulty >= 4) {
    label = 'Expert';
    color = COLORS.duoRed;
  }

  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Text key={i} style={[styles.star, { color: i <= difficulty ? color : '#C7C7CC' }]}>
          ★
        </Text>
      );
    }
    return stars;
  };

  return (
    <View style={[styles.container, style]}>
      <View style={[styles.badge, { borderColor: color }]}>
        <Text style={[styles.text, { color }]}>{label}</Text>
      </View>
      <View style={styles.starsRow}>{renderStars()}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1.5,
    marginRight: 6,
  },
  text: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    textTransform: 'uppercase',
  },
  starsRow: {
    flexDirection: 'row',
  },
  star: {
    fontSize: 12,
    marginHorizontal: 0.5,
  },
});
export default DifficultyPills;
