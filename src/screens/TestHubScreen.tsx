import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';
import { getMockTests, MockTest } from '../data/seeder';
import { CardApple } from '../components/CardApple';
import { ButtonApple } from '../components/ButtonApple';
import { useAppContext } from '../hooks/useAppContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const TestHubScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useAppContext();
  const [tests, setTests] = useState<MockTest[]>([]);
  const [testHistories, setTestHistories] = useState<Record<string, number>>({});

  const isDark = theme === 'dark';

  useEffect(() => {
    setTests(getMockTests());
    loadTestHistory();
  }, []);

  const loadTestHistory = async () => {
    try {
      const stored = await AsyncStorage.getItem('vdb_test_histories');
      if (stored) setTestHistories(JSON.parse(stored));
    } catch (e) {
      console.warn('Failed loading histories:', e);
    }
  };

  const renderTestItem = ({ item }: { item: MockTest }) => {
    const pastScore = testHistories[item.id];
    const isCompleted = pastScore !== undefined;

    return (
      <CardApple isDark={isDark} style={styles.testCard}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={[styles.cardTitle, isDark ? styles.textDark : styles.textLight]}>{item.title}</Text>
            <Text style={styles.cardMeta}>⏱️ Thời gian: {item.timeLimit} phút | 📝 {item.questions.length} câu hỏi</Text>
          </View>
          <Text style={styles.trophyIcon}>🏆</Text>
        </View>

        {isCompleted ? (
          <View style={styles.historyRow}>
            <Text style={styles.historyLabel}>Điểm thi trước đó:</Text>
            <Text style={styles.historyValue}>{pastScore}/100</Text>
          </View>
        ) : null}

        <View style={styles.actionRow}>
          <ButtonApple
            title={isCompleted ? 'THI LẠI' : 'BẮT ĐẦU THI'}
            variant={isCompleted ? 'secondary' : 'blue'}
            onPress={() => navigation.navigate('MockTest', { testId: item.id })}
            style={styles.startBtn}
          />
        </View>
      </CardApple>
    );
  };

  return (
    <View style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}>
      <View style={styles.header}>
        <Text style={[styles.title, isDark ? styles.textDark : styles.textLight]}>Đề Thi Thử TOEIC</Text>
        <Text style={styles.subtitle}>
          Trải nghiệm đề thi mô phỏng TOEIC offline đầy đủ giúp đánh giá thực lực hiện tại của bạn.
        </Text>
      </View>

      <FlatList
        data={tests}
        keyExtractor={(item) => item.id}
        renderItem={renderTestItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  bgLight: {
    backgroundColor: COLORS.bgLight,
  },
  bgDark: {
    backgroundColor: COLORS.bgDark,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 24,
    marginBottom: 16,
  },
  title: {
    fontFamily: FONTS.extraBold,
    fontSize: 22,
  },
  subtitle: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: '#8E8E93',
    lineHeight: 18,
    marginTop: 6,
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
    gap: 16,
  },
  testCard: {
    padding: 18,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  cardTitle: {
    fontFamily: FONTS.bold,
    fontSize: 16,
  },
  cardMeta: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 4,
  },
  trophyIcon: {
    fontSize: 28,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1.5,
    borderBottomColor: '#E5E5EA',
    marginBottom: 14,
  },
  historyLabel: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: '#686868',
  },
  historyValue: {
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    color: COLORS.duoGreen,
  },
  actionRow: {
    width: '100%',
  },
  startBtn: {
    width: '100%',
  },
  textLight: {
    color: COLORS.textLight,
  },
  textDark: {
    color: COLORS.textDark,
  },
});
export default TestHubScreen;
