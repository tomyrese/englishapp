import React, { useState, useRef } from 'react';
import { StyleSheet, Text, View, ScrollView, Animated, TouchableWithoutFeedback, TouchableOpacity, StatusBar, Platform } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';
import { useAppContext } from '../hooks/useAppContext';
import { CardApple } from '../components/CardApple';
import { ButtonApple } from '../components/ButtonApple';
import { ProgressBar } from '../components/ProgressBar';
import { InputApple } from '../components/InputApple';


// ==========================================
// PURE VECTOR ICONS - 100% SHARP & ALIGNED
// ==========================================

const OfflineIcon = ({ color }: { color: string }) => (
  <View style={styles.vectorIconContainer}>
    <View style={[styles.offlineDot, { backgroundColor: color }]} />
    <View style={[styles.offlineRingSmall, { borderColor: color }]} />
    <View style={[styles.offlineRingLarge, { borderColor: color }]} />
  </View>
);

const SpacedRepetitionIcon = ({ color }: { color: string }) => (
  <View style={styles.vectorIconContainer}>
    <View style={[styles.algoNode, { backgroundColor: color, top: 4, left: 10 }]} />
    <View style={[styles.algoNode, { backgroundColor: color, bottom: 4, left: 4 }]} />
    <View style={[styles.algoNode, { backgroundColor: color, bottom: 4, right: 4 }]} />
    <View style={[styles.algoLine, { backgroundColor: color, transform: [{ rotate: '30deg' }], top: 8, left: 8 }]} />
    <View style={[styles.algoLine, { backgroundColor: color, transform: [{ rotate: '-30deg' }], top: 8, right: 8 }]} />
  </View>
);

const FlameIcon = ({ color }: { color: string }) => (
  <View style={styles.vectorIconContainer}>
    <View style={[styles.flameOuter, { borderColor: color }]} />
    <View style={[styles.flameInner, { backgroundColor: color }]} />
  </View>
);

const LightningIcon = ({ color }: { color: string }) => (
  <View style={styles.vectorIconContainer}>
    <View style={[styles.lightningBar, { backgroundColor: color, transform: [{ rotate: '30deg' }], top: 4 }]} />
    <View style={[styles.lightningMid, { backgroundColor: color, transform: [{ rotate: '-15deg' }], top: 11 }]} />
    <View style={[styles.lightningBar, { backgroundColor: color, transform: [{ rotate: '30deg' }], bottom: 4 }]} />
  </View>
);

const TrophyIcon = ({ color }: { color: string }) => (
  <View style={styles.vectorIconContainer}>
    <View style={[styles.trophyCup, { borderColor: color }]} />
    <View style={[styles.trophyStand, { backgroundColor: color }]} />
    <View style={[styles.trophyBase, { backgroundColor: color }]} />
    <View style={[styles.trophyHandleLeft, { borderColor: color }]} />
    <View style={[styles.trophyHandleRight, { borderColor: color }]} />
  </View>
);

const CrownIcon = ({ color }: { color: string }) => (
  <View style={styles.vectorIconContainer}>
    <View style={styles.crownTipsContainer}>
      <View style={[styles.crownTip, { borderBottomColor: color, borderLeftColor: 'transparent', borderRightColor: 'transparent' }]} />
      <View style={[styles.crownTipCenter, { borderBottomColor: color, borderLeftColor: 'transparent', borderRightColor: 'transparent' }]} />
      <View style={[styles.crownTip, { borderBottomColor: color, borderLeftColor: 'transparent', borderRightColor: 'transparent' }]} />
    </View>
    <View style={[styles.crownBase, { backgroundColor: color }]} />
  </View>
);

const StarIcon = ({ color }: { color: string }) => (
  <View style={styles.vectorIconContainer}>
    <View style={[styles.starDiamond, { borderColor: color, transform: [{ rotate: '45deg' }] }]} />
    <View style={[styles.starDiamond, { borderColor: color, transform: [{ rotate: '90deg' }], position: 'absolute' }]} />
  </View>
);

const CapIcon = ({ color }: { color: string }) => (
  <View style={styles.vectorIconContainer}>
    <View style={[styles.capRhombus, { borderColor: color }]} />
    <View style={[styles.capBase, { borderColor: color }]} />
    <View style={[styles.capTassel, { backgroundColor: color }]} />
  </View>
);

const RocketIcon = ({ color }: { color: string }) => (
  <View style={styles.vectorIconContainer}>
    <View style={[styles.rocketBody, { borderColor: color }]} />
    <View style={[styles.rocketWing, { backgroundColor: color }]} />
  </View>
);

const WelcomeEmblem = () => (
  <View style={styles.emblemContainer}>
    <View style={styles.emblemOuterRing}>
      <View style={styles.emblemInnerRing}>
        <View style={styles.emblemBook}>
          <View style={[styles.emblemBookLine, { width: '80%' }]} />
          <View style={[styles.emblemBookLine, { width: '50%' }]} />
          <View style={[styles.emblemBookLine, { width: '70%' }]} />
        </View>
        <View style={styles.emblemStar} />
      </View>
    </View>
  </View>
);

// ==========================================
// OPTION CARD COMPONENT
// ==========================================

interface OptionCardProps {
  isSelected: boolean;
  onPress: () => void;
  iconComponent: React.ReactNode;
  title: string;
  desc: string;
  badgeText: string;
  isDark?: boolean;
  themeColor: string;
  bgActive: string;
}

const OptionCard: React.FC<OptionCardProps> = ({
  isSelected,
  onPress,
  iconComponent,
  title,
  desc,
  badgeText,
  isDark = false,
  themeColor,
  bgActive,
}) => {
  const scaleValue = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.96,
      useNativeDriver: true,
      tension: 100,
      friction: 6,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      useNativeDriver: true,
      tension: 100,
      friction: 6,
    }).start();
  };

  return (
    <TouchableWithoutFeedback
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View
        style={[
          styles.newOptionCard,
          isDark ? styles.newOptionCardDark : styles.newOptionCardLight,
          isSelected && {
            borderColor: bgActive, // EXACTLY matching the background tint
            backgroundColor: bgActive, // Unified 1 single soft color
            shadowColor: themeColor,
            shadowOpacity: 0.05,
            shadowRadius: 8,
            elevation: 1,
          },
          { transform: [{ scale: scaleValue }] }
        ]}
      >
        {/* Left Side: Centered Vector Icon Container */}
        <View style={[
          styles.emojiBadgeContainer,
          isSelected 
            ? { backgroundColor: 'transparent', borderColor: 'transparent' } 
            : (isDark ? styles.emojiBadgeContainerDarkInactive : styles.emojiBadgeContainerLightInactive)
        ]}>
          {React.cloneElement(iconComponent as React.ReactElement<{ color?: string }>, {
            color: themeColor
          })}
        </View>
        
        {/* Middle Side: Title + Flexible inline badge, and Description below */}
        <View style={styles.newOptionContent}>
          <View style={styles.newOptionTitleRow}>
            <Text style={[
              styles.newOptionTitle,
              isDark ? styles.textDark : styles.textLight,
              isSelected && { color: themeColor }
            ]}>
              {title}
            </Text>
            
            <View style={[
              styles.inlineBadge,
              isSelected 
                ? { backgroundColor: 'transparent', borderColor: 'transparent' } 
                : (isDark ? styles.inlineBadgeDarkInactive : styles.inlineBadgeLightInactive)
            ]}>
              <Text style={[
                styles.inlineBadgeText,
                isSelected ? { color: themeColor } : styles.inlineBadgeTextInactive
              ]}>
                {badgeText}
              </Text>
            </View>
          </View>
          <Text style={styles.newOptionDesc}>{desc}</Text>
        </View>

        {/* Right Side: Elegant Custom Radio button */}
        <View style={[
          styles.radioCircle,
          isSelected 
            ? { borderColor: themeColor, backgroundColor: 'transparent' } 
            : { borderColor: isDark ? '#3A3B45' : '#E5E5EA', backgroundColor: 'transparent' }
        ]}>
          {isSelected && (
            <View style={[styles.radioDot, { backgroundColor: themeColor }]} />
          )}
        </View>
      </Animated.View>
    </TouchableWithoutFeedback>
  );
};

// ==========================================
// ONBOARDING SCREEN MAIN COMPONENT
// ==========================================

export const OnboardingScreen: React.FC<{ navigation: any }> = () => {
  const { completeOnboarding, setUserNameSetting, theme } = useAppContext();
  const [step, setStep] = useState(0);
  const [nameInput, setNameInput] = useState('');
  const [selectedGoal, setSelectedGoal] = useState<number>(10);
  const [selectedTarget, setSelectedTarget] = useState<string>('B1 (450-650)');

  const isDark = theme === 'dark';
  const statusBarHeight = Platform.OS === 'android' ? (StatusBar.currentHeight || 32) : 44;

  // Premium goal choices with customized sharp vectors
  const goalOptions = [
    { 
      icon: <LightningIcon color="#58CC02" />, 
      title: 'Dễ học', 
      value: 5, 
      desc: '5 phút học nhàn nhã mỗi ngày', 
      badgeText: '5 từ/ngày', 
      themeColor: '#58CC02', 
      bgActive: '#F1F9EB', // Solid Opaque pastel green
      borderActive: '#F1F9EB' 
    },
    { 
      icon: <FlameIcon color="#1CB0F6" />, 
      title: 'Vừa sức', 
      value: 10, 
      desc: '10 phút học tiêu chuẩn mỗi ngày', 
      badgeText: '10 từ/ngày', 
      themeColor: '#1CB0F6', 
      bgActive: '#E8F6FC', // Solid Opaque pastel blue
      borderActive: '#E8F6FC' 
    },
    { 
      icon: <TrophyIcon color="#FF9600" />, 
      title: 'Quyết tâm', 
      value: 20, 
      desc: '15 phút học chăm chỉ mỗi ngày', 
      badgeText: '20 từ/ngày', 
      themeColor: '#FF9600', 
      bgActive: '#FFF7EC', // Solid Opaque pastel orange
      borderActive: '#FFF7EC' 
    },
    { 
      icon: <CrownIcon color="#FF4B4B" />, 
      title: 'Đột phá', 
      value: 30, 
      desc: '25 phút học tăng tốc mỗi ngày', 
      badgeText: '30 từ/ngày', 
      themeColor: '#FF4B4B', 
      bgActive: '#FFF2F2', // Solid Opaque pastel red
      borderActive: '#FFF2F2' 
    },
  ];

  const targetOptions = [
    { 
      icon: <StarIcon color="#58CC02" />, 
      title: 'Sơ cấp A2', 
      value: 'A2 (300-450)', 
      desc: 'Từ vựng nền tảng & ngữ pháp cơ bản', 
      badgeText: 'A2 (300-450)', 
      themeColor: '#58CC02', 
      bgActive: '#F1F9EB', // Solid Opaque pastel green
      borderActive: '#F1F9EB' 
    },
    { 
      icon: <CapIcon color="#1CB0F6" />, 
      title: 'Trung cấp B1', 
      value: 'B1 (450-650)', 
      desc: 'Luyện nghe nói giao tiếp & đọc hiểu', 
      badgeText: 'B1 (450-650)', 
      themeColor: '#1CB0F6', 
      bgActive: '#E8F6FC', // Solid Opaque pastel blue
      borderActive: '#E8F6FC' 
    },
    { 
      icon: <RocketIcon color="#FF9600" />, 
      title: 'Cao cấp B2', 
      value: 'B2 (650-850+)', 
      desc: 'Đọc hiểu chuyên sâu & nâng cao', 
      badgeText: 'B2 (650-850+)', 
      themeColor: '#FF9600', 
      bgActive: '#FFF7EC', // Solid Opaque pastel orange
      borderActive: '#FFF7EC' 
    },
  ];

  const handleNext = () => {
    if (step === 1) {
      const finalName = nameInput.trim() || 'Bạn học TOEIC';
      setUserNameSetting(finalName);
    }

    if (step < 3) {
      setStep(prev => prev + 1);
    } else {
      completeOnboarding(selectedGoal, selectedTarget);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(prev => prev - 1);
    }
  };

  // Progress is normalized over 4 steps now
  const progress = (step + 1) / 4;

  return (
    <View style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}>
      {/* HEADER PROGRESS */}
      <View style={[styles.header, { paddingTop: statusBarHeight + 8 }]}>
        <View style={styles.headerLeft}>
          {step > 0 && (
            <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
              <Text style={styles.backText}>‹ Quay lại</Text>
            </TouchableOpacity>
          )}
        </View>
        <ProgressBar progress={progress} color={COLORS.duoBlue} style={styles.progress} />
        <View style={styles.headerRight}>
          <Text style={styles.stepText}>{step + 1}/4</Text>
        </View>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 24 }]} 
        showsVerticalScrollIndicator={false}
      >
        {/* STEP 0: WELCOME SCREEN */}
        {step === 0 && (
          <View style={styles.slide}>
            <WelcomeEmblem />
            <Text style={[styles.title, isDark ? styles.textDark : styles.textLight]}>TOEIC Master Offline</Text>
            <Text style={styles.subtitle}>Học tiếng Anh chuẩn Quốc tế — Hoàn toàn không cần mạng internet</Text>

            <CardApple isDark={isDark} style={styles.glassCard}>
              <Text style={[styles.cardHeader, isDark ? styles.textDark : styles.textLight]}>🚀 Tính năng cao cấp hoàn toàn offline:</Text>
              
              <View style={styles.benefitRow}>
                <View style={[styles.benefitIconContainer, { backgroundColor: 'rgba(28, 176, 246, 0.12)', borderColor: 'rgba(28, 176, 246, 0.25)' }]}>
                  <OfflineIcon color="#1CB0F6" />
                </View>
                <View style={styles.benefitTextCol}>
                  <Text style={[styles.benefitTitle, isDark ? styles.textDark : styles.textLight]}>Hoạt động Offline 100%</Text>
                  <Text style={styles.benefitDesc}>Học mọi lúc mọi nơi mà không sợ hết dung lượng mạng.</Text>
                </View>
              </View>

              <View style={styles.benefitRow}>
                <View style={[styles.benefitIconContainer, { backgroundColor: 'rgba(88, 204, 2, 0.12)', borderColor: 'rgba(88, 204, 2, 0.25)' }]}>
                  <SpacedRepetitionIcon color="#58CC02" />
                </View>
                <View style={styles.benefitTextCol}>
                  <Text style={[styles.benefitTitle, isDark ? styles.textDark : styles.textLight]}>Học Lặp Lại Ngắt Quãng</Text>
                  <Text style={styles.benefitDesc}>Thuật toán SuperMemo-2 giúp bạn nhớ từ vựng vĩnh viễn.</Text>
                </View>
              </View>

              <View style={styles.benefitRow}>
                <View style={[styles.benefitIconContainer, { backgroundColor: 'rgba(255, 150, 0, 0.12)', borderColor: 'rgba(255, 150, 0, 0.25)' }]}>
                  <FlameIcon color="#FF9600" />
                </View>
                <View style={styles.benefitTextCol}>
                  <Text style={[styles.benefitTitle, isDark ? styles.textDark : styles.textLight]}>Streak Tuần Kịch Tính</Text>
                  <Text style={styles.benefitDesc}>Duy trì thói quen học tập bền bỉ như Duolingo.</Text>
                </View>
              </View>
            </CardApple>
          </View>
        )}

        {/* STEP 1: CHOOSE NAME (PERSONALIZED UPGRADE) */}
        {step === 1 && (
          <View style={styles.slide}>
            <View style={styles.avatarPreviewContainer}>
              <View style={styles.avatarIconWrapper}>
                <View style={styles.avatarHead} />
                <View style={styles.avatarShoulders} />
              </View>
              <View style={styles.avatarSparkle} />
            </View>
            <Text style={[styles.questionTitle, isDark ? styles.textDark : styles.textLight]}>Tên của bạn là gì?</Text>
            <Text style={styles.questionSubtitle}>Hãy cho chúng tôi biết tên để cá nhân hóa lộ trình học của bạn tốt nhất.</Text>

            <View style={styles.inputContainer}>
              <InputApple
                isDark={isDark}
                placeholder="Nhập tên của bạn tại đây..."
                value={nameInput}
                onChangeText={setNameInput}
                maxLength={20}
                autoFocus={true}
              />
            </View>
          </View>
        )}

        {/* STEP 2: SELECT DAILY GOAL */}
        {step === 2 && (
          <View style={styles.slide}>
            <Text style={[styles.questionTitle, isDark ? styles.textDark : styles.textLight]}>
              Chào {nameInput.trim() || 'bạn'}! Mục tiêu hàng ngày?
            </Text>
            <Text style={styles.questionSubtitle}>Chọn số lượng từ mới muốn học mỗi ngày để duy trì ngọn lửa Streak bền bỉ.</Text>

            <View style={styles.optionsList}>
              {goalOptions.map(option => {
                const isSelected = selectedGoal === option.value;
                return (
                  <OptionCard
                    key={option.value}
                    isSelected={isSelected}
                    onPress={() => setSelectedGoal(option.value)}
                    iconComponent={option.icon}
                    title={option.title}
                    desc={option.desc}
                    badgeText={option.badgeText}
                    isDark={isDark}
                    themeColor={option.themeColor}
                    bgActive={option.bgActive}
                  />
                );
              })}
            </View>
          </View>
        )}

        {/* STEP 3: SELECT TOEIC TARGET */}
        {step === 3 && (
          <View style={styles.slide}>
            <Text style={[styles.questionTitle, isDark ? styles.textDark : styles.textLight]}>Mục tiêu trình độ?</Text>
            <Text style={styles.questionSubtitle}>Chúng tôi sẽ tự động đề xuất lộ trình luyện tập phù hợp với mục tiêu của bạn.</Text>

            <View style={styles.optionsList}>
              {targetOptions.map(option => {
                const isSelected = selectedTarget === option.value;
                return (
                  <OptionCard
                    key={option.value}
                    isSelected={isSelected}
                    onPress={() => setSelectedTarget(option.value)}
                    iconComponent={option.icon}
                    title={option.title}
                    desc={option.desc}
                    badgeText={option.badgeText}
                    isDark={isDark}
                    themeColor={option.themeColor}
                    bgActive={option.bgActive}
                  />
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>

      {/* FOOTER ACTIONS */}
      <View style={[styles.footer, isDark ? styles.footerDark : styles.footerLight, { paddingBottom: 24, alignItems: 'center' }]}>
        <ButtonApple
          title={step === 0 ? 'BẮT ĐẦU NGAY' : step === 3 ? 'HOÀN TẤT SETUP' : 'TIẾP TỤC'}
          variant="blue"
          onPress={handleNext}
          style={styles.actionButton}
        />
      </View>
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
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  headerLeft: {
    width: 85,
    alignItems: 'flex-start',
  },
  headerRight: {
    width: 85,
    alignItems: 'flex-end',
  },
  backBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  backText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: '#8E8E93',
  },
  progress: {
    flex: 1,
  },
  stepText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: '#8E8E93',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  slide: {
    width: '100%',
    alignItems: 'center',
  },
  // High fidelity vector-drawn welcome emblem
  emblemContainer: {
    width: 110,
    height: 110,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emblemOuterRing: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(28, 176, 246, 0.06)',
    borderWidth: 1.5,
    borderColor: 'rgba(28, 176, 246, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emblemInnerRing: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: 'rgba(28, 176, 246, 0.15)',
    borderWidth: 2,
    borderColor: 'rgba(28, 176, 246, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#1CB0F6',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
  },
  emblemBook: {
    width: 32,
    height: 42,
    borderWidth: 3,
    borderColor: '#1CB0F6',
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 4,
    paddingVertical: 6,
    justifyContent: 'space-between',
  },
  emblemBookLine: {
    height: 3,
    backgroundColor: '#1CB0F6',
    borderRadius: 1.5,
  },
  emblemStar: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 10,
    height: 10,
    backgroundColor: '#FF9600',
    transform: [{ rotate: '45deg' }],
    borderRadius: 1.5,
  },
  // High fidelity personalized avatar preview card
  avatarPreviewContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(175, 82, 222, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(175, 82, 222, 0.2)',
    position: 'relative',
  },
  avatarIconWrapper: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarHead: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 3,
    borderColor: '#AF52DE',
    marginBottom: 4,
  },
  avatarShoulders: {
    width: 32,
    height: 12,
    borderWidth: 3,
    borderColor: '#AF52DE',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderBottomWidth: 0,
  },
  avatarSparkle: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 8,
    height: 8,
    backgroundColor: '#FF9600',
    transform: [{ rotate: '45deg' }],
    borderRadius: 1,
  },
  title: {
    fontFamily: FONTS.extraBold,
    fontSize: 26,
    textAlign: 'center',
  },
  textLight: {
    color: COLORS.textLight,
  },
  textDark: {
    color: COLORS.textDark,
  },
  subtitle: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
    paddingHorizontal: 10,
    marginBottom: 24,
  },
  glassCard: {
    width: '100%',
    padding: 20,
  },
  cardHeader: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    marginBottom: 20,
  },
  benefitRow: {
    flexDirection: 'row',
    marginBottom: 20,
    alignItems: 'center',
  },
  benefitIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    overflow: 'hidden',
  },
  benefitTextCol: {
    flex: 1,
    justifyContent: 'center',
  },
  benefitTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
  },
  benefitDesc: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: '#8E8E93',
    lineHeight: 16,
    marginTop: 2,
  },
  questionTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 22,
    textAlign: 'center',
    marginBottom: 8,
  },
  questionSubtitle: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  inputContainer: {
    width: '100%',
    paddingHorizontal: 12,
    marginTop: 10,
  },
  optionsList: {
    width: '100%',
  },
  // HIGH-END PREMIUM OPTION CARDS WITH PERFECT SPACING & DYNAMIC LAYOUTS
  newOptionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 20,
    borderWidth: 2,
    marginBottom: 12,
    width: '100%',
    elevation: 2,
    shadowOffset: { width: 0, height: 4 },
  },
  newOptionCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E5EA',
    shadowColor: '#1CB0F6',
    shadowOpacity: 0.04,
    shadowRadius: 8,
  },
  newOptionCardDark: {
    backgroundColor: '#1C1D24',
    borderColor: '#3A3B45',
    shadowColor: '#000000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  emojiBadgeContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  emojiBadgeContainerLightInactive: {
    backgroundColor: 'rgba(142, 142, 147, 0.08)',
    borderColor: 'rgba(142, 142, 147, 0.15)',
  },
  emojiBadgeContainerDarkInactive: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  newOptionContent: {
    flex: 1,
    marginLeft: 12,
    marginRight: 10,
    justifyContent: 'center',
  },
  newOptionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  newOptionTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    marginRight: 8,
  },
  newOptionDesc: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 2,
  },
  inlineBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 2,
    alignSelf: 'center',
  },
  inlineBadgeLightInactive: {
    backgroundColor: 'rgba(142, 142, 147, 0.06)',
    borderColor: 'rgba(142, 142, 147, 0.12)',
  },
  inlineBadgeDarkInactive: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  inlineBadgeText: {
    fontFamily: FONTS.bold,
    fontSize: 10,
  },
  inlineBadgeTextInactive: {
    color: '#8E8E93',
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
  },
  footerLight: {
    backgroundColor: COLORS.bgLight,
    borderTopColor: 'rgba(0, 0, 0, 0.05)',
  },
  footerDark: {
    backgroundColor: COLORS.bgDark,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  actionButton: {
    width: '100%',
  },

  // ==========================================
  // VECTOR SHAPES GENERATOR STYLES
  // ==========================================
  vectorIconContainer: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  // Offline Icon styles
  offlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  offlineRingSmall: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.5,
    borderBottomColor: 'transparent',
    borderLeftColor: 'transparent',
    transform: [{ rotate: '-45deg' }],
  },
  offlineRingLarge: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderBottomColor: 'transparent',
    borderLeftColor: 'transparent',
    transform: [{ rotate: '-45deg' }],
  },
  // Algorithm Nodes styles
  algoNode: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    position: 'absolute',
  },
  algoLine: {
    width: 1.2,
    height: 12,
    position: 'absolute',
  },
  // Flame styles
  flameOuter: {
    width: 12,
    height: 18,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    borderWidth: 2,
    transform: [{ rotate: '-15deg' }],
  },
  flameInner: {
    width: 5,
    height: 8,
    borderTopLeftRadius: 2.5,
    borderTopRightRadius: 2.5,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    position: 'absolute',
    bottom: 4,
  },
  // Lightning styles
  lightningBar: {
    width: 2.5,
    height: 14,
    position: 'absolute',
  },
  lightningMid: {
    width: 8,
    height: 2.5,
    position: 'absolute',
  },
  // Trophy styles
  trophyCup: {
    width: 14,
    height: 10,
    borderBottomLeftRadius: 7,
    borderBottomRightRadius: 7,
    borderWidth: 2,
    top: -2,
    backgroundColor: '#FFFFFF',
    zIndex: 2,
  },
  trophyStand: {
    width: 2,
    height: 6,
    top: -2,
  },
  trophyBase: {
    width: 12,
    height: 2.5,
    borderRadius: 1,
    top: -2,
  },
  trophyHandleLeft: {
    position: 'absolute',
    width: 5,
    height: 6,
    borderWidth: 1.5,
    borderRightWidth: 0,
    borderTopLeftRadius: 3,
    borderBottomLeftRadius: 3,
    left: 1,
    top: 6,
  },
  trophyHandleRight: {
    position: 'absolute',
    width: 5,
    height: 6,
    borderWidth: 1.5,
    borderLeftWidth: 0,
    borderTopRightRadius: 3,
    borderBottomRightRadius: 3,
    right: 1,
    top: 6,
  },
  // Crown styles
  crownTipsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 10,
    marginBottom: 1,
  },
  crownTip: {
    width: 0,
    height: 0,
    borderStyle: 'solid',
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderBottomWidth: 4,
    top: 1,
  },
  crownTipCenter: {
    width: 0,
    height: 0,
    borderStyle: 'solid',
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderBottomWidth: 6,
    marginHorizontal: 1.5,
  },
  crownBase: {
    width: 13,
    height: 2.5,
    borderRadius: 1,
  },
  // Star styles
  starDiamond: {
    width: 12,
    height: 12,
    borderWidth: 2,
  },
  // Cap styles
  capRhombus: {
    width: 16,
    height: 10,
    borderWidth: 2,
    transform: [{ rotateX: '60deg' }, { rotateZ: '45deg' }],
    top: -2,
    backgroundColor: '#FFFFFF',
    zIndex: 2,
  },
  capBase: {
    width: 10,
    height: 4,
    borderWidth: 2,
    borderTopWidth: 0,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    top: -1,
  },
  capTassel: {
    position: 'absolute',
    width: 1.5,
    height: 8,
    right: 3,
    top: 8,
    borderRadius: 0.5,
  },
  // Rocket styles
  rocketBody: {
    width: 10,
    height: 16,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    borderWidth: 2,
    transform: [{ rotate: '45deg' }],
    backgroundColor: '#FFFFFF',
    zIndex: 2,
  },
  rocketWing: {
    position: 'absolute',
    width: 14,
    height: 3,
    bottom: 5,
    borderRadius: 1,
  },
  onboardingAuthBtn: {
    marginTop: 12,
    paddingVertical: 8,
  },
  onboardingAuthText: {
    fontFamily: FONTS.extraBold,
    fontSize: 12.5,
    color: COLORS.duoBlue,
    textDecorationLine: 'underline',
  },
});

export default OnboardingScreen;
