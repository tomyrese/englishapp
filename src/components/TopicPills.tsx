import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';

interface TopicPillsProps {
  topics: string[];
  selectedTopic: string;
  onSelectTopic: (topic: string) => void;
  style?: ViewStyle;
}

export const TopicPills: React.FC<TopicPillsProps> = ({
  topics,
  selectedTopic,
  onSelectTopic,
  style,
}) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={[styles.scrollContainer, style]}
      contentContainerStyle={styles.content}
    >
      {topics.map((topic) => {
        const isSelected = selectedTopic.toLowerCase() === topic.toLowerCase();
        return (
          <TouchableOpacity
            key={topic}
            onPress={() => onSelectTopic(topic)}
            activeOpacity={0.8}
            style={[
              styles.pill,
              isSelected ? styles.pillSelected : styles.pillUnselected,
            ]}
          >
            <Text
              style={[
                styles.text,
                isSelected ? styles.textSelected : styles.textUnselected,
              ]}
            >
              {topic}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    marginVertical: 8,
  },
  content: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    alignItems: 'center',
    gap: 8,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pillSelected: {
    backgroundColor: COLORS.duoBlue,
    borderColor: COLORS.duoBlue,
  },
  pillUnselected: {
    backgroundColor: '#FFFFFF',
    borderColor: COLORS.borderLight,
  },
  text: {
    fontFamily: FONTS.bold,
    fontSize: 14,
  },
  textSelected: {
    color: '#FFFFFF',
  },
  textUnselected: {
    color: '#686868',
  },
});
export default TopicPills;
