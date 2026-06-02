import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';
import { db, Session } from '../database/db';
import { CardApple } from '../components/CardApple';
import { useAppContext } from '../hooks/useAppContext';

export const StatsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useAppContext();
  const [sessions, setSessions] = useState<Session[]>([]);

  const isDark = theme === 'dark';

  useEffect(() => {
    const loadStats = async () => {
      try {
        const list = await db.getSessions();
        // Sort sessions by date descending
        const sorted = list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setSessions(sorted);
      } catch (e) {
        console.warn('Failed querying sessions:', e);
      }
    };
    loadStats();
  }, []);

  const renderSessionItem = ({ item }: { item: Session }) => {
    return (
      <CardApple isDark={isDark} style={styles.sessionCard}>
        <View style={styles.cardHeader}>
          <Text style={[styles.sessionDate, isDark ? styles.textDark : styles.textLight]}>🗓️ {item.date}</Text>
          <Text style={styles.xpText}>+ {item.xp_earned} XP</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.metricsRow}>
          <View style={styles.metric}>
            <Text style={styles.metricVal}>{item.words_learned}</Text>
            <Text style={styles.metricSub}>Từ đã thuộc</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricVal}>{item.score}</Text>
            <Text style={styles.metricSub}>Điểm tích lũy</Text>
          </View>
        </View>
      </CardApple>
    );
  };

  return (
    <View style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}>
      {/* HEADER SECTION */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.modernBackBtn}>
          <Text style={styles.modernBackText}>‹</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, isDark ? styles.textDark : styles.textLight]}>Lịch Sử Học Tập</Text>
      </View>

      <FlatList
        data={sessions}
        keyExtractor={(item) => item.date}
        renderItem={renderSessionItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>Chưa có lịch sử học tập được ghi lại. Hãy bắt đầu học để lưu giữ tiến trình nhé!</Text>
          </View>
        }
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 16,
    borderBottomWidth: 1.5,
    borderColor: '#E5E5EA',
  },
  modernBackBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E5E5EA',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#1CB0F6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    marginRight: 12,
  },
  modernBackText: {
    fontSize: 24,
    fontFamily: FONTS.bold,
    color: COLORS.duoBlue,
    marginTop: -4,
  },
  headerTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  sessionCard: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sessionDate: {
    fontFamily: FONTS.bold,
    fontSize: 14,
  },
  xpText: {
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    color: COLORS.duoBlue,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E5EA',
    marginBottom: 12,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  metric: {
    alignItems: 'center',
  },
  metricVal: {
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    color: COLORS.duoGreen,
  },
  metricSub: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: '#8E8E93',
    marginTop: 2,
  },
  emptyBox: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 18,
  },
  textLight: {
    color: COLORS.textLight,
  },
  textDark: {
    color: COLORS.textDark,
  },
});
export default StatsScreen;
