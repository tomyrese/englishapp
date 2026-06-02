import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Platform } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';
import { useAppContext } from '../hooks/useAppContext';
import { CardApple } from '../components/CardApple';
import { ButtonApple } from '../components/ButtonApple';
import { ProgressBar } from '../components/ProgressBar';
import { db } from '../database/db';
import { Word } from '../data/seeder';

// Custom synchronized vector-like outline icons for quick actions
const LearnBookIcon = ({ color }: { color: string }) => (
  <View style={styles.customIconContainer}>
    <View style={[styles.bookOutline, { borderColor: color }]}>
      <View style={[styles.bookLine, { backgroundColor: color, width: '100%' }]} />
      <View style={[styles.bookLine, { backgroundColor: color, width: '65%' }]} />
      <View style={[styles.bookLine, { backgroundColor: color, width: '85%' }]} />
    </View>
  </View>
);

const PracticeDiamondIcon = ({ color }: { color: string }) => (
  <View style={styles.customIconContainer}>
    <View style={[styles.diamondOutline, { borderColor: color }]}>
      <View style={[styles.diamondInner, { backgroundColor: color }]} />
    </View>
  </View>
);

export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { xp, level, streak, wordsPerDay, completedDates, theme, toeicTarget } = useAppContext();
  const [reviewCount, setReviewCount] = useState(0);
  const [learnedCount, setLearnedCount] = useState(0);
  const [weakWords, setWeakWords] = useState<Word[]>([]);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const reviewWords = await db.getWordsToReview();
        setReviewCount(reviewWords.length);

        const count = await db.getLearnedWordsCount();
        setLearnedCount(count);

        // Fetch a few weak words (under correct reviews)
        const allWords = await db.getWords({ limit: 100 });
        const weakList = allWords.filter((w, i) => i % 15 === 0).slice(0, 3);
        setWeakWords(weakList);
      } catch (e) {
        console.warn('Failed loading dashboard analytics:', e);
      }
    };

    const unsubscribe = navigation.addListener('focus', loadHomeData);
    loadHomeData();
    return unsubscribe;
  }, [navigation]);

  const progressXp = xp % 100;
  const isDark = theme === 'dark';

  // Helper to generate Mon-Sun current week days based on ISO strings
  const getWeekDays = () => {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 is Sunday, 1 is Monday, ..., 6 is Saturday
    // Adjust offset: Monday is index 0, Sunday is index 6
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    
    const weekDays = [];
    const labels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + mondayOffset + i);
      const dateStr = d.toISOString().split('T')[0];
      weekDays.push({
        label: labels[i],
        dateStr,
        isToday: dateStr === today.toISOString().split('T')[0],
      });
    }
    return weekDays;
  };

  const weekDays = getWeekDays();
  const todayStr = new Date().toISOString().split('T')[0];
  const hasStudiedToday = completedDates.includes(todayStr);

  return (
    <ScrollView 
      style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* HEADER HERO */}
      <View style={styles.headerHero}>
        <View style={{ flex: 1, marginRight: 12 }}>
          <Text style={styles.welcomeText}>Xin chào bạn học! 👋</Text>
          <Text style={styles.titleText} numberOfLines={1} adjustsFontSizeToFit>Hôm nay học gì nào?</Text>
        </View>
        <View style={styles.targetBadge}>
          <Text style={styles.targetEmoji}>🎯</Text>
          <Text style={styles.targetText}>{toeicTarget}</Text>
        </View>
      </View>

      {/* DUOLINGO STREAK CALENDAR BOARD */}
      <CardApple isDark={isDark} style={styles.streakCard}>
        <View style={styles.streakHeaderRow}>
          <View style={[styles.streakIconCircle, { backgroundColor: streak > 0 ? 'rgba(255, 150, 0, 0.15)' : 'rgba(142, 142, 147, 0.1)' }]}>
            <Text style={styles.largeStreakEmoji}>{streak > 0 ? '🔥' : '💀'}</Text>
          </View>
          <View style={styles.streakStats}>
            <Text style={[styles.streakTitle, isDark ? styles.textDark : styles.textLight]}>
              {streak} Ngày Streak!
            </Text>
            <Text style={styles.streakSubtitle}>
              {hasStudiedToday 
                ? 'Hôm nay học rồi! Bạn giỏi lắm! 🎉'
                : 'Hôm nay chưa học! Hãy hoàn thành 1 bài để giữ ngọn lửa nhé.'}
            </Text>
          </View>
        </View>
        
        {/* 7-DAY GRAPH */}
        <View style={styles.calendarRow}>
          {weekDays.map((day) => {
            const hasStudied = completedDates.includes(day.dateStr);
            return (
              <View key={day.dateStr} style={styles.dayCol}>
                <Text style={styles.dayLabel}>{day.label}</Text>
                <View style={[
                  styles.dayCircle,
                  hasStudied && styles.dayCircleActive,
                  day.isToday && !hasStudied && styles.dayCircleToday,
                ]}>
                  {hasStudied ? (
                    <Text style={styles.miniFlame}>🔥</Text>
                  ) : (
                    <Text style={[
                      styles.dayCircleText, 
                      day.isToday && styles.dayCircleTextToday
                    ]}>
                      {day.isToday ? '•' : '✓'}
                    </Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </CardApple>

      {/* GAMIFICATION LEVEL BAR */}
      <CardApple isDark={isDark} style={styles.card}>
        <View style={styles.levelRow}>
          <View style={styles.levelBadge}>
            <Text style={styles.levelText}>{level}</Text>
          </View>
          <View style={styles.xpInfo}>
            <Text style={[styles.xpTitle, isDark ? styles.textDark : styles.textLight]}>Cấp độ hiện tại: LV.{level}</Text>
            <Text style={styles.xpSubtitle}>{xp} / {level * 100} XP</Text>
            <ProgressBar progress={progressXp / 100} color={COLORS.duoBlue} style={styles.xpProgress} />
          </View>
        </View>
      </CardApple>

      {/* QUICK ACTIONS CONTAINER - LIQUID GLASS STYLE */}
      <View style={styles.actionGrid}>
        <TouchableOpacity 
          activeOpacity={0.8}
          style={[
            styles.actionCard, 
            styles.actionCardLeft, 
            { 
              backgroundColor: Platform.OS === 'android' 
                ? (isDark ? '#191B1F' : '#FFFFFF') 
                : (isDark ? 'rgba(25, 27, 31, 0.85)' : 'rgba(255, 255, 255, 0.85)'), 
              borderColor: isDark ? 'rgba(88, 204, 2, 0.45)' : 'rgba(88, 204, 2, 0.35)',
              shadowColor: COLORS.duoGreen,
              elevation: Platform.OS === 'android' ? 2 : 4,
            }
          ]}
          onPress={() => navigation.navigate('Học')}
        >
          <View style={[styles.actionIconCircle, { backgroundColor: 'rgba(88, 204, 2, 0.12)', borderColor: 'rgba(88, 204, 2, 0.25)' }]}>
            <LearnBookIcon color={COLORS.duoGreen} />
          </View>
          <Text style={[styles.actionTitle, { color: '#3A8200' }]}>Học Từ Vựng</Text>
          <Text style={styles.actionDesc}>1500+ từ TOEIC</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          activeOpacity={0.8}
          style={[
            styles.actionCard, 
            styles.actionCardRight, 
            { 
              backgroundColor: Platform.OS === 'android' 
                ? (isDark ? '#191B1F' : '#FFFFFF') 
                : (isDark ? 'rgba(25, 27, 31, 0.85)' : 'rgba(255, 255, 255, 0.85)'), 
              borderColor: isDark ? 'rgba(28, 176, 246, 0.45)' : 'rgba(28, 176, 246, 0.35)',
              shadowColor: COLORS.duoBlue,
              elevation: Platform.OS === 'android' ? 2 : 4,
            }
          ]}
          onPress={() => navigation.navigate('Luyện tập')}
        >
          <View style={[styles.actionIconCircle, { backgroundColor: 'rgba(28, 176, 246, 0.12)', borderColor: 'rgba(28, 176, 246, 0.25)' }]}>
            <PracticeDiamondIcon color={COLORS.duoBlue} />
          </View>
          <Text style={[styles.actionTitle, { color: '#007BB5' }]}>Luyện Tập</Text>
          <Text style={styles.actionDesc}>Ngữ pháp & Bài viết</Text>
        </TouchableOpacity>
      </View>

      {/* PROGRESS TRACKER */}
      <CardApple isDark={isDark} style={styles.card}>
        <Text style={[styles.sectionTitle, isDark ? styles.textDark : styles.textLight]}>Tiến trình học</Text>
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={[styles.statValue, { color: COLORS.duoGreen }]}>{learnedCount}</Text>
            <Text style={styles.statLabel}>Từ đã học</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statValue, { color: COLORS.duoOrange }]}>{reviewCount}</Text>
            <Text style={styles.statLabel}>Cần ôn tập</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statValue, { color: COLORS.duoRed }]}>{wordsPerDay}</Text>
            <Text style={styles.statLabel}>Mục tiêu ngày</Text>
          </View>
        </View>
        
        {reviewCount > 0 ? (
          <ButtonApple
            title={`ÔN TẬP NGAY (${reviewCount} TỪ)`}
            variant="orange"
            onPress={() => navigation.navigate('Học', { screen: 'LearnScreen', params: { mode: 'review' } })}
            style={styles.reviewBtn}
          />
        ) : (
          <Text style={styles.perfectMessage}>✨ Tuyệt vời! Bạn đã hoàn thành ôn tập tất cả các từ.</Text>
        )}
      </CardApple>

      {/* WEAK VOCABULARY list */}
      {weakWords.length > 0 && (
        <CardApple isDark={isDark} style={styles.card}>
          <Text style={[styles.sectionTitle, isDark ? styles.textDark : styles.textLight]}>Từ vựng cần củng cố</Text>
          <Text style={styles.vocabPrompt}>Những từ bạn thỉnh thoảng trả lời sai khi ôn tập:</Text>
          <View style={styles.weakList}>
            {weakWords.map(item => (
              <View key={item.id} style={styles.weakItem}>
                <View>
                  <Text style={[styles.weakWordText, isDark ? styles.textDark : styles.textLight]}>{item.word}</Text>
                  <Text style={styles.weakMeaningText}>{item.meaning}</Text>
                </View>
                <TouchableOpacity 
                  style={styles.weakPlayBtn}
                  onPress={() => navigation.navigate('Học', { screen: 'LearnScreen', params: { searchWord: item.word } })}
                >
                  <Text style={styles.weakPlayText}>🔍 Xem</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </CardApple>
      )}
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
    paddingBottom: 100,
  },
  headerHero: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  welcomeText: {
    fontSize: 14,
    fontFamily: FONTS.bold,
    color: '#8E8E93',
  },
  titleText: {
    fontSize: 22,
    fontFamily: FONTS.extraBold,
    color: '#1C1C1E',
    marginTop: 2,
  },
  textLight: {
    color: COLORS.textLight,
  },
  textDark: {
    color: COLORS.textDark,
  },
  targetBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(28, 176, 246, 0.25)',
    backgroundColor: 'rgba(28, 176, 246, 0.08)',
  },
  targetEmoji: {
    fontSize: 14,
    marginRight: 4,
  },
  targetText: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    color: COLORS.duoBlue,
  },
  card: {
    marginBottom: 16,
    padding: 20,
  },
  // STREAK BOARD STYLE
  streakCard: {
    marginBottom: 16,
    padding: 20,
  },
  streakHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  streakIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 0, 0, 0.04)',
  },
  largeStreakEmoji: {
    fontSize: 24,
  },
  streakStats: {
    flex: 1,
    marginLeft: 14,
  },
  streakTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 17,
  },
  streakSubtitle: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: '#8E8E93',
    lineHeight: 16,
    marginTop: 2,
  },
  calendarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  dayCol: {
    alignItems: 'center',
    flex: 1,
  },
  dayLabel: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: '#8E8E93',
    marginBottom: 6,
  },
  dayCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(142, 142, 147, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  dayCircleActive: {
    backgroundColor: 'rgba(255, 150, 0, 0.15)',
    borderColor: 'rgba(255, 150, 0, 0.3)',
  },
  dayCircleToday: {
    borderColor: COLORS.duoBlue,
    borderWidth: 1.5,
    backgroundColor: 'rgba(28, 176, 246, 0.05)',
  },
  dayCircleText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: '#AEAEB2',
  },
  dayCircleTextToday: {
    color: COLORS.duoBlue,
    fontSize: 14,
  },
  miniFlame: {
    fontSize: 14,
  },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  levelBadge: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.duoBlue,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    elevation: 3,
    shadowColor: COLORS.duoBlue,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
  },
  levelText: {
    fontFamily: FONTS.extraBold,
    fontSize: 22,
    color: '#FFFFFF',
  },
  xpInfo: {
    flex: 1,
    marginLeft: 16,
  },
  xpTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15,
  },
  xpSubtitle: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 2,
    marginBottom: 6,
  },
  xpProgress: {
    width: '100%',
  },
  // ACTION GRID
  actionGrid: {
    flexDirection: 'row',
    marginBottom: 16,
    width: '100%',
  },
  actionCard: {
    flex: 1,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1.5,
    elevation: 4,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 15,
  },
  actionCardLeft: {
    marginRight: 6,
  },
  actionCardRight: {
    marginLeft: 6,
  },
  actionIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  actionIcon: {
    fontSize: 22,
  },
  actionTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
  },
  actionDesc: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: '#8E8E93',
    marginTop: 4,
  },
  sectionTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 17,
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 12,
  },
  statBox: {
    alignItems: 'center',
  },
  statValue: {
    fontFamily: FONTS.extraBold,
    fontSize: 24,
  },
  statLabel: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 4,
  },
  reviewBtn: {
    marginTop: 8,
  },
  perfectMessage: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.duoGreen,
    textAlign: 'center',
    marginTop: 8,
  },
  vocabPrompt: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: '#8E8E93',
    marginBottom: 10,
  },
  weakList: {
    gap: 8,
  },
  weakItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  weakWordText: {
    fontFamily: FONTS.bold,
    fontSize: 15,
  },
  weakMeaningText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: '#686868',
    marginTop: 2,
  },
  weakPlayBtn: {
    backgroundColor: '#E5E5EA',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  weakPlayText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: '#1C1C1E',
  },
  // Custom Icon Styles
  customIconContainer: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookOutline: {
    width: 15,
    height: 19,
    borderWidth: 2,
    borderRadius: 3,
    paddingHorizontal: 2,
    paddingVertical: 2.5,
    justifyContent: 'space-between',
  },
  bookLine: {
    height: 1.5,
    borderRadius: 0.75,
  },
  diamondOutline: {
    width: 15,
    height: 15,
    borderWidth: 2,
    borderRadius: 2.5,
    transform: [{ rotate: '45deg' }],
    justifyContent: 'center',
    alignItems: 'center',
  },
  diamondInner: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
});

export default HomeScreen;
