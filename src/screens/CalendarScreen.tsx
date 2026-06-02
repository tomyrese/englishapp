import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';
import { useAppContext } from '../hooks/useAppContext';
import { CardApple } from '../components/CardApple';

export const CalendarScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { completedDates, streak, theme } = useAppContext();
  const isDark = theme === 'dark';

  // Construct dates for current month
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth(); // 0-indexed

  const monthNames = [
    'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
    'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'
  ];

  const firstDay = new Date(year, month, 1).getDay(); // Day of week (0-6)
  const totalDays = new Date(year, month + 1, 0).getDate(); // Days in month

  const renderDays = () => {
    const dayCells = [];
    
    // Empty placeholders for preceding week days offset
    for (let i = 0; i < firstDay; i++) {
      dayCells.push(<View key={`empty-${i}`} style={styles.dayCellEmpty} />);
    }

    // Days grid
    for (let day = 1; day <= totalDays; day++) {
      const dayDate = new Date(year, month, day);
      const dateString = dayDate.toISOString().split('T')[0];
      const isStudied = completedDates.includes(dateString);
      const isToday = day === today.getDate();

      dayCells.push(
        <View 
          key={`day-${day}`} 
          style={[
            styles.dayCell, 
            isStudied && styles.dayCellStudied,
            isToday && styles.dayCellToday,
          ]}
        >
          <Text 
            style={[
              styles.dayText, 
              isStudied && styles.dayTextStudied,
              isToday && styles.dayTextToday,
              isDark && !isStudied && !isToday && styles.textDark
            ]}
          >
            {day}
          </Text>
        </View>
      );
    }

    return dayCells;
  };

  return (
    <ScrollView style={[styles.container, isDark ? styles.bgDark : styles.bgLight]} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {/* HEADER SECTION */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.modernBackBtn}>
          <Text style={styles.modernBackText}>‹</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, isDark ? styles.textDark : styles.textLight]}>Lịch Học Tập</Text>
      </View>

      {/* MONTH INDICATOR CARD */}
      <CardApple isDark={isDark} style={styles.card}>
        <View style={styles.monthHeader}>
          <Text style={[styles.monthTitle, isDark ? styles.textDark : styles.textLight]}>
            {monthNames[month]} {year}
          </Text>
          <View style={styles.streakBadge}>
            <Text style={styles.streakEmoji}>🔥</Text>
            <Text style={styles.streakText}>{streak} NGÀY</Text>
          </View>
        </View>

        {/* DAY LABELS ROW */}
        <View style={styles.weekRow}>
          {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map((d) => (
            <Text key={d} style={styles.weekLabel}>{d}</Text>
          ))}
        </View>

        {/* DAYS GRID */}
        <View style={styles.grid}>{renderDays()}</View>
      </CardApple>

      <CardApple isDark={isDark} style={styles.card}>
        <Text style={[styles.sectionTitle, isDark ? styles.textDark : styles.textLight]}>Ghi chú ký hiệu</Text>
        <View style={styles.legendRow}>
          <View style={[styles.legendIndicator, styles.dayCellStudied]} />
          <Text style={styles.legendLabel}>Ngày đã hoàn thành bài học</Text>
        </View>
        <View style={styles.legendRow}>
          <View style={[styles.legendIndicator, styles.dayCellTodayOutline]} />
          <Text style={styles.legendLabel}>Ngày hôm nay</Text>
        </View>
      </CardApple>
    </ScrollView>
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
  scrollContent: {
    padding: 16,
    paddingTop: 24,
    paddingBottom: 40,
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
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
  card: {
    padding: 20,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  monthTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 18,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.duoOrange,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  streakEmoji: {
    fontSize: 14,
    marginRight: 4,
  },
  streakText: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    color: '#FFFFFF',
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  weekLabel: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: '#8E8E93',
    width: 32,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: 10,
  },
  dayCell: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  dayCellEmpty: {
    width: 38,
    height: 38,
  },
  dayCellToday: {
    borderColor: COLORS.duoBlue,
  },
  dayCellTodayOutline: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.duoBlue,
  },
  dayCellStudied: {
    backgroundColor: COLORS.duoGreen,
    borderColor: COLORS.duoGreen,
  },
  dayText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: '#1C1C1E',
  },
  dayTextToday: {
    color: COLORS.duoBlue,
  },
  dayTextStudied: {
    color: '#FFFFFF',
  },
  sectionTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    marginBottom: 14,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  legendIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 10,
  },
  legendLabel: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: '#686868',
  },
  textLight: {
    color: COLORS.textLight,
  },
  textDark: {
    color: COLORS.textDark,
  },
});
export default CalendarScreen;
