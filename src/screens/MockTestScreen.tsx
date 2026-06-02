import React, { useState, useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Alert } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';
import { getMockTests, MockTest } from '../data/seeder';
import { CardApple } from '../components/CardApple';
import { ButtonApple } from '../components/ButtonApple';
import { ProgressBar } from '../components/ProgressBar';
import { AudioButton } from '../components/AudioButton';
import { useAppContext } from '../hooks/useAppContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const MockTestScreen: React.FC<{ navigation: any, route: any }> = ({ navigation, route }) => {
  const { addXp, theme, showAlert } = useAppContext();
  const { testId } = route.params;

  const [test, setTest] = useState<MockTest | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(0); // in seconds
  const [testFinished, setTestFinished] = useState(false);

  const isDark = theme === 'dark';
  const timerRef = useRef<any>(null);

  useEffect(() => {
    const rawTests = getMockTests();
    const currentTest = rawTests.find(t => t.id === testId);
    if (currentTest) {
      setTest(currentTest);
      setTimeLeft(currentTest.timeLimit * 60);
    }
  }, [testId]);

  useEffect(() => {
    if (timeLeft > 0 && !testFinished) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleFinishTest();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(timerRef.current);
  }, [timeLeft, testFinished]);

  const handleSelectOption = (questionId: string, option: string) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: option,
    }));
  };

  const handleFinishTest = async () => {
    if (!test) return;
    clearInterval(timerRef.current);

    // Calculate score
    let correctCount = 0;
    for (const q of test.questions) {
      if (selectedAnswers[q.id] === q.answer) {
        correctCount++;
      }
    }

    const calculatedScore = Math.round((correctCount / test.questions.length) * 100);
    setTestFinished(true);

    try {
      // Persist results
      const savedHistories = await AsyncStorage.getItem('vdb_test_histories');
      const histories = savedHistories ? JSON.parse(savedHistories) : {};
      histories[test.id] = calculatedScore;
      await AsyncStorage.setItem('vdb_test_histories', JSON.stringify(histories));

      // Add gamification XP
      await addXp(calculatedScore);
    } catch (e) {
      console.warn('Failed saving exam score:', e);
    }

    // Go to Review Screen
    navigation.replace('MockTestReview', {
      testId: test.id,
      score: calculatedScore,
      userAnswers: selectedAnswers,
    });
  };

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  if (!test) return null;

  const currentQuestion = test.questions[currentIndex];
  const answeredCount = Object.keys(selectedAnswers).length;
  const progressPercent = test.questions.length > 0 ? answeredCount / test.questions.length : 0;

  return (
    <View style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}>
      {/* TEST PANEL TIMER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => {
          showAlert({
            title: 'Thoát kiểm tra?',
            desc: 'Kết quả thi thử hiện tại của bạn sẽ bị hủy bỏ.',
            type: 'confirm',
            confirmText: 'THOÁT',
            cancelText: 'Ở LẠI',
            onConfirm: () => navigation.goBack()
          });
        }}>
          <Text style={styles.exitBtn}>✖️</Text>
        </TouchableOpacity>
        <Text style={[styles.timerText, timeLeft < 300 && styles.timerAlert]}>
          ⏱️ {formatTime(timeLeft)}
        </Text>
        <TouchableOpacity onPress={handleFinishTest}>
          <Text style={styles.submitBtn}>NỘP BÀI</Text>
        </TouchableOpacity>
      </View>

      <ProgressBar progress={progressPercent} color={COLORS.duoBlue} style={styles.progressBar} />

      {/* QUESTION PANELS */}
      <ScrollView style={styles.scrollArena} contentContainerStyle={styles.contentStyle} showsVerticalScrollIndicator={false}>
        <CardApple isDark={isDark} style={styles.questionCard}>
          <View style={styles.qMeta}>
            <Text style={styles.sectionLabel}>CÂU HỎI {currentIndex + 1}/{test.questions.length}</Text>
            <Text style={styles.typeBadge}>{currentQuestion.type.toUpperCase()}</Text>
          </View>

          {/* Listening part trigger */}
          {currentQuestion.type === 'listening' && currentQuestion.audioUrl && (
            <View style={styles.listeningBox}>
              <AudioButton text={currentQuestion.audioUrl} size={64} />
              <Text style={styles.listenLabel}>Bấm để nghe file âm thanh mô phỏng</Text>
            </View>
          )}

          <Text style={[styles.questionText, isDark ? styles.textDark : styles.textLight]}>
            {currentQuestion.question}
          </Text>

          <View style={styles.optionsList}>
            {currentQuestion.options.map((opt) => {
              const isSelected = selectedAnswers[currentQuestion.id] === opt;
              return (
                <TouchableOpacity
                  key={opt}
                  onPress={() => handleSelectOption(currentQuestion.id, opt)}
                  style={[
                    styles.optionBtn,
                    isDark ? styles.optDark : styles.optLight,
                    isSelected && styles.optSelected,
                  ]}
                >
                  <Text style={[styles.optionText, isSelected && styles.optTextSelected]}>
                    {opt}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </CardApple>
      </ScrollView>

      {/* FOOTER PAGINATION CONTROLS */}
      <View style={styles.footer}>
        <ButtonApple
          title="TRƯỚC"
          variant="secondary"
          disabled={currentIndex === 0}
          onPress={() => setCurrentIndex(prev => prev - 1)}
          style={styles.pagerBtn}
        />
        <ButtonApple
          title={currentIndex + 1 === test.questions.length ? "NỘP BÀI" : "TIẾP THEO"}
          variant="blue"
          onPress={() => {
            if (currentIndex + 1 === test.questions.length) {
              handleFinishTest();
            } else {
              setCurrentIndex(prev => prev + 1);
            }
          }}
          style={styles.pagerBtn}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 16,
    borderBottomWidth: 1.5,
    borderColor: '#E5E5EA',
  },
  exitBtn: {
    fontSize: 16,
    color: '#8E8E93',
  },
  timerText: {
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    color: '#1C1C1E',
  },
  timerAlert: {
    color: COLORS.duoRed,
  },
  submitBtn: {
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    color: COLORS.duoBlue,
  },
  progressBar: {
    width: '100%',
  },
  scrollArena: {
    flex: 1,
  },
  contentStyle: {
    padding: 16,
    paddingBottom: 32,
  },
  questionCard: {
    padding: 20,
  },
  qMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionLabel: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: '#8E8E93',
    letterSpacing: 1,
  },
  typeBadge: {
    backgroundColor: '#E6F8FF',
    color: COLORS.duoBlue,
    fontFamily: FONTS.bold,
    fontSize: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  listeningBox: {
    alignItems: 'center',
    marginVertical: 12,
    padding: 12,
    backgroundColor: '#F2F2F7',
    borderRadius: 14,
  },
  listenLabel: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 8,
  },
  questionText: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 20,
  },
  optionsList: {
    gap: 10,
  },
  optionBtn: {
    borderWidth: 2,
    borderRadius: 14,
    padding: 14,
  },
  optLight: {
    backgroundColor: '#FFFFFF',
    borderColor: COLORS.borderLight,
  },
  optDark: {
    backgroundColor: '#2C2C2E',
    borderColor: COLORS.borderDark,
  },
  optSelected: {
    borderColor: COLORS.duoBlue,
    backgroundColor: 'transparent',
  },
  optionText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: '#1C1C1E',
  },
  optTextSelected: {
    color: COLORS.duoBlue,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    paddingBottom: 36,
    gap: 16,
  },
  pagerBtn: {
    flex: 1,
  },
  textLight: {
    color: COLORS.textLight,
  },
  textDark: {
    color: COLORS.textDark,
  },
});
export default MockTestScreen;
