import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Platform } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';
import { useAppContext } from '../hooks/useAppContext';
import { CardApple } from '../components/CardApple';
import { ProgressBar } from '../components/ProgressBar';
import { db, Achievement } from '../database/db';

interface AchievementItem {
  id: string;
  title: string;
  desc: string;
  emoji: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  targetVal?: number;
}

export const ProfileScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { xp, level, streak, theme, userName } = useAppContext();
  const [unlockedList, setUnlockedList] = useState<Achievement[]>([]);
  const [totalLearned, setTotalLearned] = useState(0);
  const [activeFilter, setActiveFilter] = useState<'all' | 'unlocked' | 'locked' | 'legendary'>('all');

  const isDark = theme === 'dark';

  // High-fidelity rich list of 12 categorized achievements
  const ALL_ACHIEVEMENTS: AchievementItem[] = [
    { id: 'firstWord', title: 'Khởi đầu tốt', desc: 'Đạt mốc 100 XP học tập đầu tiên', emoji: '🌱', rarity: 'common', difficulty: 'easy', targetVal: 100 },
    { id: 'vocabExplorer', title: 'Từ vựng Tân thủ', desc: 'Học thành công 10 từ vựng đầu tiên', emoji: '📖', rarity: 'common', difficulty: 'easy', targetVal: 10 },
    { id: 'perfectDay', title: 'Ngày Hoàn Hảo', desc: 'Hoàn thành trọn vẹn mục tiêu học từ mỗi ngày', emoji: '✨', rarity: 'common', difficulty: 'easy' },
    { id: 'testTaker', title: 'Chinh Phục Đề Thi', desc: 'Tích lũy đạt mốc 1000 XP học tập', emoji: '🎯', rarity: 'rare', difficulty: 'medium', targetVal: 1000 },
    { id: 'vocabMaster', title: 'Thần đồng Từ Vựng', desc: 'Tích lũy đạt mốc 500 XP học tập', emoji: '👑', rarity: 'rare', difficulty: 'medium', targetVal: 500 },
    { id: 'streak7', title: 'Siêu chiến binh', desc: 'Đạt chuỗi liên tục 7 ngày học tập', emoji: '🔥', rarity: 'rare', difficulty: 'medium', targetVal: 7 },
    { id: 'streak14', title: 'Chiến binh Bền bỉ', desc: 'Đạt chuỗi liên tục 14 ngày học tập', emoji: '⚡', rarity: 'epic', difficulty: 'hard', targetVal: 14 },
    { id: 'xpCollector', title: 'Triệu phú Tri thức', desc: 'Tích lũy đạt mốc 1500 XP học tập', emoji: '💰', rarity: 'epic', difficulty: 'hard', targetVal: 1500 },
    { id: 'scorePerfect', title: 'Thủ khoa Thi thử', desc: 'Làm đề thi thử TOEIC tích lũy trên 800 XP', emoji: '🥇', rarity: 'epic', difficulty: 'hard', targetVal: 800 },
    { id: 'streak30', title: 'Huyền thoại Lửa ấm', desc: 'Đạt chuỗi liên tục 30 ngày học tập', emoji: '☄️', rarity: 'legendary', difficulty: 'expert', targetVal: 30 },
    { id: 'vocabGod', title: 'Từ điển Di động', desc: 'Học thành công 100 từ vựng đầu tiên', emoji: '🧠', rarity: 'legendary', difficulty: 'expert', targetVal: 100 },
    { id: 'testChampion', title: 'Nhà Vô Địch', desc: 'Hoàn thành đề thi thử đạt điểm tối đa', emoji: '🏆', rarity: 'legendary', difficulty: 'expert' },
  ];

  // Removed handleLogoutPress for offline-only app

  useEffect(() => {
    const loadProfileData = async () => {
      try {
        const unlocked = await db.getAchievements();
        const earnedIds = unlocked.map(u => u.id);
        
        const learned = await db.getLearnedWordsCount();
        setTotalLearned(learned);

        // Dynamic self-healing auto-unlock logic based on user stats
        if (xp >= 100 && !earnedIds.includes('firstWord')) {
          await db.unlockAchievement('firstWord');
        }
        if (xp >= 500 && !earnedIds.includes('vocabMaster')) {
          await db.unlockAchievement('vocabMaster');
        }
        if (streak >= 7 && !earnedIds.includes('streak7')) {
          await db.unlockAchievement('streak7');
        }
        if (streak >= 14 && !earnedIds.includes('streak14')) {
          await db.unlockAchievement('streak14');
        }
        if (learned >= 10 && !earnedIds.includes('vocabExplorer')) {
          await db.unlockAchievement('vocabExplorer');
        }
        if (xp >= 800 && !earnedIds.includes('scorePerfect')) {
          await db.unlockAchievement('scorePerfect');
        }
        if (streak >= 30 && !earnedIds.includes('streak30')) {
          await db.unlockAchievement('streak30');
        }
        if (learned >= 100 && !earnedIds.includes('vocabGod')) {
          await db.unlockAchievement('vocabGod');
        }
        if (xp >= 1500 && !earnedIds.includes('xpCollector')) {
          await db.unlockAchievement('xpCollector');
        }
        if (xp >= 1000 && !earnedIds.includes('testTaker')) {
          await db.unlockAchievement('testTaker');
        }

        const refreshed = await db.getAchievements();
        setUnlockedList(refreshed);
      } catch (e) {
        console.warn('Failed loading achievements:', e);
      }
    };

    const unsubscribe = navigation.addListener('focus', loadProfileData);
    loadProfileData();
    return unsubscribe;
  }, [navigation, xp, streak, totalLearned]);

  const nextLevelXp = level * 100;
  const currentLevelProgress = xp % 100;
  const progressRatio = currentLevelProgress / 100;

  // Rarity styling configuration
  const RARITY_DETAILS = {
    common: { name: 'Phổ biến', color: '#8E8E93', bg: 'rgba(142, 142, 147, 0.08)', border: 'rgba(142, 142, 147, 0.15)', glow: 'transparent' },
    rare: { name: 'Hiếm', color: COLORS.duoBlue, bg: 'rgba(28, 176, 246, 0.08)', border: 'rgba(28, 176, 246, 0.25)', glow: 'rgba(28, 176, 246, 0.1)' },
    epic: { name: 'Sử thi', color: '#8A2BE2', bg: 'rgba(138, 43, 226, 0.08)', border: 'rgba(138, 43, 226, 0.25)', glow: 'rgba(138, 43, 226, 0.12)' },
    legendary: { name: 'Huyền thoại', color: COLORS.duoOrange, bg: 'rgba(255, 150, 0, 0.08)', border: 'rgba(255, 150, 0, 0.35)', glow: 'rgba(255, 150, 0, 0.18)' },
  };

  const DIFFICULTY_DETAILS = {
    easy: { name: 'Dễ', color: COLORS.duoGreen },
    medium: { name: 'T.Bình', color: COLORS.duoOrange },
    hard: { name: 'Khó', color: COLORS.duoRed },
    expert: { name: 'Cực khó', color: '#8A2BE2' },
  };

  // Custom function to calculate and render badge progression for locked trophies
  const renderAchievementProgress = (achId: string, targetVal?: number) => {
    if (!targetVal) return null;
    let currentVal = 0;
    if (achId === 'firstWord' || achId === 'vocabMaster' || achId === 'scorePerfect' || achId === 'xpCollector' || achId === 'testTaker') currentVal = xp;
    else if (achId === 'vocabExplorer' || achId === 'vocabGod') currentVal = totalLearned;
    else if (achId === 'streak7' || achId === 'streak14' || achId === 'streak30') currentVal = streak;

    const progress = Math.min(1, currentVal / targetVal);
    const progressPercent = Math.round(progress * 100);

    return (
      <View style={styles.badgeProgressContainer}>
        <View style={styles.badgeProgressInfo}>
          <Text style={styles.badgeProgressText}>{currentVal}/{targetVal}</Text>
          <Text style={styles.badgeProgressText}>{progressPercent}%</Text>
        </View>
        <ProgressBar progress={progress} color={COLORS.duoBlue} style={styles.badgeProgressBar} />
      </View>
    );
  };

  // Determine Level Avatar based on level
  const getLevelAvatar = () => {
    if (level >= 15) return '👑';
    if (level >= 10) return '⚡';
    if (level >= 5) return '📖';
    return '🌱';
  };

  // Filter trophies dynamically
  const getFilteredAchievements = () => {
    return ALL_ACHIEVEMENTS.filter(ach => {
      const isUnlocked = unlockedList.some(u => u.id === ach.id);
      if (activeFilter === 'unlocked') return isUnlocked;
      if (activeFilter === 'locked') return !isUnlocked;
      if (activeFilter === 'legendary') return ach.rarity === 'legendary' || ach.rarity === 'epic';
      return true; // 'all'
    });
  };

  const filteredTrophies = getFilteredAchievements();

  return (
    <ScrollView 
      style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* HEADER ROW WITH SETTINGS ICON */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, isDark ? styles.textDark : styles.textLight]}>Hồ Sơ Cá Nhân</Text>
          <Text style={styles.subtitle}>Theo dõi tiến trình & chinh phục thành tích</Text>
        </View>
        <TouchableOpacity 
          onPress={() => navigation.navigate('Settings')}
          style={[styles.settingsBtn, isDark && styles.settingsBtnDark]}
          activeOpacity={0.8}
        >
          <Text style={styles.settingsBtnEmoji}>⚙️</Text>
        </TouchableOpacity>
      </View>

      {/* USER HERO BANNER GLASS CARD */}
      <CardApple isDark={isDark} style={styles.heroCard}>
        <View style={styles.heroLayout}>
          <View style={[styles.avatarCircle, { shadowColor: COLORS.duoBlue }]}>
            <Text style={styles.avatarEmoji}>{getLevelAvatar()}</Text>
            <View style={styles.miniLevelBadge}>
              <Text style={styles.miniLevelText}>{level}</Text>
            </View>
          </View>

          <View style={styles.heroDetails}>
            <Text style={[styles.userName, isDark ? styles.textDark : styles.textLight]}>{userName}</Text>
            <Text style={styles.userSubtitle}>
              Học viên Ưu tú
            </Text>
            
            <View style={styles.levelProgressSection}>
              <View style={styles.xpRow}>
                <Text style={styles.xpLabel}>Cấp độ {level}</Text>
                <Text style={styles.xpValue}>{xp} / {nextLevelXp} XP</Text>
              </View>
              <ProgressBar progress={progressRatio} color={COLORS.duoGreen} style={styles.progressBar} />
              <Text style={styles.xpSubtext}>Còn {nextLevelXp - xp} XP để lên cấp tiếp theo!</Text>
            </View>
          </View>
        </View>
      </CardApple>

      {/* 2x2 DETAILED STATISTICS GRID */}
      <View style={styles.statsGrid}>
        <View style={styles.gridRow}>
          <CardApple isDark={isDark} style={[styles.statTile, { borderLeftColor: COLORS.duoOrange }]}>
            <View style={[styles.tileIconCircle, { backgroundColor: 'rgba(255, 150, 0, 0.12)' }]}>
              <Text style={styles.tileEmoji}>🔥</Text>
            </View>
            <Text style={[styles.tileVal, isDark ? styles.textDark : styles.textLight]}>{streak}</Text>
            <Text style={styles.tileLabel}>Ngày Streak</Text>
          </CardApple>

          <CardApple isDark={isDark} style={[styles.statTile, { borderLeftColor: COLORS.duoGreen }]}>
            <View style={[styles.tileIconCircle, { backgroundColor: 'rgba(88, 204, 2, 0.12)' }]}>
              <Text style={styles.tileEmoji}>📚</Text>
            </View>
            <Text style={[styles.tileVal, isDark ? styles.textDark : styles.textLight]}>{totalLearned}</Text>
            <Text style={styles.tileLabel}>Từ Đã Học</Text>
          </CardApple>
        </View>

        <View style={styles.gridRow}>
          <CardApple isDark={isDark} style={[styles.statTile, { borderLeftColor: COLORS.duoBlue }]}>
            <View style={[styles.tileIconCircle, { backgroundColor: 'rgba(28, 176, 246, 0.12)' }]}>
              <Text style={styles.tileEmoji}>🎓</Text>
            </View>
            <Text style={[styles.tileVal, isDark ? styles.textDark : styles.textLight]}>LV.{level}</Text>
            <Text style={styles.tileLabel}>Trình Độ</Text>
          </CardApple>

          <CardApple isDark={isDark} style={[styles.statTile, { borderLeftColor: '#8A2BE2' }]}>
            <View style={[styles.tileIconCircle, { backgroundColor: 'rgba(138, 43, 226, 0.12)' }]}>
              <Text style={styles.tileEmoji}>✨</Text>
            </View>
            <Text style={[styles.tileVal, isDark ? styles.textDark : styles.textLight]}>{xp}</Text>
            <Text style={styles.tileLabel}>Tổng Điểm XP</Text>
          </CardApple>
        </View>
      </View>

      {/* QUICK LINK ACTION BUTTONS */}
      <View style={styles.actionsContainer}>
        {/* Removed Premium Upgrade button for offline-only app */}

        <TouchableOpacity 
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Stats')}
          style={[styles.actionButton, isDark ? styles.actionButtonDark : styles.actionButtonLight, { borderColor: COLORS.duoBlue }]}
        >
          <Text style={styles.actionButtonEmoji}>📊</Text>
          <Text style={[styles.actionButtonText, { color: COLORS.duoBlue }]}>THỐNG KÊ CHI TIẾT</Text>
          <Text style={[styles.actionButtonChevron, { color: COLORS.duoBlue }]}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Calendar')}
          style={[styles.actionButton, isDark ? styles.actionButtonDark : styles.actionButtonLight, { borderColor: '#8A2BE2' }]}
        >
          <Text style={styles.actionButtonEmoji}>📅</Text>
          <Text style={[styles.actionButtonText, { color: '#8A2BE2' }]}>LỊCH TRÌNH HOÀN THÀNH</Text>
          <Text style={[styles.actionButtonChevron, { color: '#8A2BE2' }]}>›</Text>
        </TouchableOpacity>

        {/* Removed Auth/Logout buttons for offline-only app */}
      </View>

      {/* UNLOCKED TROPHY TROPHIES */}
      <CardApple isDark={isDark} style={styles.trophiesCard}>
        <View style={styles.trophyHeaderTitleRow}>
          <Text style={[styles.sectionTitle, isDark ? styles.textDark : styles.textLight]}>Danh Hiệu & Thành Tích</Text>
          <Text style={styles.trophySummaryText}>{unlockedList.length}/{ALL_ACHIEVEMENTS.length} Đã mở</Text>
        </View>

        {/* HIGH-FIDELITY GLASS SEGMENTED FILTERS */}
        <View style={[styles.filterContainer, isDark ? styles.filterContainerDark : styles.filterContainerLight]}>
          <TouchableOpacity 
            onPress={() => setActiveFilter('all')} 
            style={[styles.filterTab, activeFilter === 'all' && (isDark ? styles.activeTabDark : styles.activeTabLight)]}
          >
            <Text style={[styles.filterTabText, activeFilter === 'all' && styles.activeFilterTabText, isDark ? styles.textDark : styles.textLight]}>Tất cả</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={() => setActiveFilter('unlocked')} 
            style={[styles.filterTab, activeFilter === 'unlocked' && (isDark ? styles.activeTabDark : styles.activeTabLight)]}
          >
            <Text style={[styles.filterTabText, activeFilter === 'unlocked' && styles.activeFilterTabText, isDark ? styles.textDark : styles.textLight]}>Đã mở</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={() => setActiveFilter('locked')} 
            style={[styles.filterTab, activeFilter === 'locked' && (isDark ? styles.activeTabDark : styles.activeTabLight)]}
          >
            <Text style={[styles.filterTabText, activeFilter === 'locked' && styles.activeFilterTabText, isDark ? styles.textDark : styles.textLight]}>Đang làm</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={() => setActiveFilter('legendary')} 
            style={[styles.filterTab, activeFilter === 'legendary' && (isDark ? styles.activeTabDark : styles.activeTabLight)]}
          >
            <Text style={[styles.filterTabText, activeFilter === 'legendary' && styles.activeFilterTabText, isDark ? styles.textDark : styles.textLight]}>Sử thi/Hiếm</Text>
          </TouchableOpacity>
        </View>

        {/* DYNAMIC LIST OF CATEGORIZED TROPHIES */}
        <View style={styles.trophiesList}>
          {filteredTrophies.map((ach) => {
            const isUnlocked = unlockedList.some(u => u.id === ach.id);
            const rarity = RARITY_DETAILS[ach.rarity];
            const difficulty = DIFFICULTY_DETAILS[ach.difficulty];

            return (
              <View 
                key={ach.id} 
                style={[
                  styles.trophyRow, 
                  isUnlocked 
                    ? (isDark ? styles.unlockedRowDark : styles.unlockedRowLight) 
                    : styles.lockedRow,
                  { borderColor: isUnlocked ? rarity.color : 'rgba(0,0,0,0.05)', shadowColor: rarity.glow }
                ]}
              >
                <View style={[
                  styles.trophyIconBox, 
                  isUnlocked 
                    ? { backgroundColor: rarity.bg, borderColor: rarity.color }
                    : styles.lockedIconBox
                ]}>
                  <Text style={[styles.trophyEmoji, !isUnlocked && { opacity: 0.25 }]}>
                    {isUnlocked ? ach.emoji : '🔒'}
                  </Text>
                </View>

                <View style={styles.trophyInfo}>
                  <View style={styles.trophyHeaderRow}>
                    <Text style={[styles.trophyTitle, isDark ? styles.textDark : styles.textLight]}>
                      {ach.title}
                    </Text>
                    {isUnlocked ? (
                      <View style={[styles.unlockedBadge, { backgroundColor: rarity.bg }]}>
                        <Text style={[styles.unlockedBadgeText, { color: rarity.color }]}>{rarity.name}</Text>
                      </View>
                    ) : (
                      <View style={[styles.unlockedBadge, { backgroundColor: 'rgba(0, 0, 0, 0.05)' }]}>
                        <Text style={[styles.unlockedBadgeText, { color: '#8E8E93' }]}>{rarity.name}</Text>
                      </View>
                    )}
                  </View>

                  <Text style={styles.trophyDesc}>{ach.desc}</Text>

                  {/* PILLS ROW: DIFFICULTY & RARITY */}
                  <View style={styles.pillsRow}>
                    <View style={[styles.pill, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0,0,0,0.03)' }]}>
                      <Text style={styles.pillLabel}>Độ khó: </Text>
                      <Text style={[styles.pillValue, { color: difficulty.color }]}>{difficulty.name}</Text>
                    </View>

                    <View style={[styles.pill, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0,0,0,0.03)' }]}>
                      <Text style={styles.pillLabel}>Độ hiếm: </Text>
                      <Text style={[styles.pillValue, { color: rarity.color }]}>{rarity.name}</Text>
                    </View>
                  </View>
                  
                  {/* Dynamic Interactive Progress bar for locked metrics */}
                  {!isUnlocked && renderAchievementProgress(ach.id, ach.targetVal)}
                </View>
              </View>
            );
          })}

          {filteredTrophies.length === 0 && (
            <Text style={styles.emptyText}>Không tìm thấy thành tích nào phù hợp với bộ lọc.</Text>
          )}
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
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontFamily: FONTS.extraBold,
    fontSize: 24,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 2,
  },
  settingsBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E5E5EA',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#1CB0F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  settingsBtnDark: {
    backgroundColor: '#2C2C2E',
    borderColor: '#3A3A3C',
  },
  settingsBtnEmoji: {
    fontSize: 18,
  },
  // HERO CARD styles
  heroCard: {
    padding: 20,
    marginBottom: 20,
    borderRadius: 24,
  },
  heroLayout: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFFFFF',
    borderWidth: 3,
    borderColor: COLORS.duoBlue,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  avatarImage: {
    width: 74,
    height: 74,
    borderRadius: 37,
  },
  avatarEmoji: {
    fontSize: 40,
  },
  miniLevelBadge: {
    position: 'absolute',
    bottom: -6,
    right: -6,
    backgroundColor: COLORS.duoGreen,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniLevelText: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    color: '#FFFFFF',
  },
  heroDetails: {
    flex: 1,
    marginLeft: 20,
  },
  userName: {
    fontFamily: FONTS.extraBold,
    fontSize: 20,
    letterSpacing: 0.2,
  },
  userSubtitle: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.duoBlue,
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  levelProgressSection: {
    marginTop: 10,
  },
  xpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  xpLabel: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: '#8E8E93',
  },
  xpValue: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    color: COLORS.duoGreen,
  },
  progressBar: {
    width: '100%',
    height: 7,
  },
  xpSubtext: {
    fontFamily: FONTS.medium,
    fontSize: 10,
    color: '#AEAEB2',
    marginTop: 4,
  },
  // STATS GRID styles
  statsGrid: {
    marginBottom: 20,
    gap: 12,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statTile: {
    flex: 1,
    padding: 16,
    borderRadius: 20,
    borderLeftWidth: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  tileEmoji: {
    fontSize: 20,
  },
  tileVal: {
    fontFamily: FONTS.extraBold,
    fontSize: 18,
  },
  tileLabel: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: '#8E8E93',
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  // LINK ACTIONS styles
  actionsContainer: {
    marginBottom: 20,
    gap: 10,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 1.5,
  },
  actionButtonLight: {
    backgroundColor: '#FFFFFF',
  },
  actionButtonDark: {
    backgroundColor: '#1E1F25',
  },
  actionButtonEmoji: {
    fontSize: 18,
    marginRight: 12,
  },
  actionButtonText: {
    flex: 1,
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    letterSpacing: 0.5,
  },
  actionButtonChevron: {
    fontSize: 22,
    fontFamily: FONTS.bold,
    marginTop: -2,
  },
  // TROPHIES / ACHIEVEMENTS REDESIGN
  trophiesCard: {
    padding: 20,
    borderRadius: 24,
  },
  trophyHeaderTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 18,
  },
  trophySummaryText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.duoBlue,
  },
  // SEGMENTED FILTER ROW
  filterContainer: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 3,
    marginBottom: 20,
  },
  filterContainerLight: {
    backgroundColor: '#E5E5EA',
  },
  filterContainerDark: {
    backgroundColor: '#1E1F25',
    borderWidth: 1,
    borderColor: '#2C2C2E',
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeTabLight: {
    backgroundColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
  },
  activeTabDark: {
    backgroundColor: '#2C2C2E',
  },
  filterTabText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: '#8E8E93',
  },
  activeFilterTabText: {
    fontFamily: FONTS.extraBold,
  },
  trophiesList: {
    gap: 12,
  },
  trophyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 14,
    elevation: 1.5,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  unlockedRowLight: {
    backgroundColor: '#FFFFFF',
  },
  unlockedRowDark: {
    backgroundColor: '#1E1F25',
  },
  lockedRow: {
    backgroundColor: 'rgba(0, 0, 0, 0.02)',
    opacity: 0.6,
  },
  trophyIconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  lockedIconBox: {
    backgroundColor: '#E5E5EA',
    borderColor: '#AEAEB2',
  },
  trophyEmoji: {
    fontSize: 22,
  },
  trophyInfo: {
    flex: 1,
    marginLeft: 14,
  },
  trophyHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  trophyTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 14,
  },
  unlockedBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  unlockedBadgeText: {
    fontFamily: FONTS.bold,
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  trophyDesc: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: '#8E8E93',
    marginTop: 3,
    lineHeight: 15,
  },
  // PILLS ROW
  pillsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    marginBottom: 2,
  },
  pill: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignItems: 'center',
  },
  pillLabel: {
    fontFamily: FONTS.bold,
    fontSize: 9,
    color: '#8E8E93',
  },
  pillValue: {
    fontFamily: FONTS.extraBold,
    fontSize: 9,
  },
  emptyText: {
    textAlign: 'center',
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: '#8E8E93',
    marginVertical: 20,
  },
  textLight: {
    color: COLORS.textLight,
  },
  textDark: {
    color: COLORS.textDark,
  },
  // CLOUD SYNC BANNER & USER EMAIL
  userEmailText: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: '#8E8E93',
    marginTop: 2,
  },
  syncBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: COLORS.duoBlue,
    backgroundColor: Platform.OS === 'android' ? '#F0F9FF' : 'rgba(28, 176, 246, 0.05)',
    marginBottom: 20,
  },
  syncBannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  syncBannerEmoji: {
    fontSize: 28,
    marginRight: 14,
  },
  syncBannerTextContainer: {
    flex: 1,
    paddingRight: 8,
  },
  syncBannerTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    color: COLORS.duoBlue,
  },
  syncBannerDesc: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: '#8E8E93',
    marginTop: 2,
    lineHeight: 15,
  },
  syncBannerChevron: {
    fontSize: 22,
    fontFamily: FONTS.bold,
    color: COLORS.duoBlue,
  },
  // ACHIEVEMENT PROGRESS STYLES
  badgeProgressContainer: {
    marginTop: 10,
    width: '100%',
  },
  badgeProgressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  badgeProgressText: {
    fontFamily: FONTS.bold,
    fontSize: 9,
    color: '#8E8E93',
  },
  badgeProgressBar: {
    width: '100%',
    height: 5,
  },
});

export default ProfileScreen;
