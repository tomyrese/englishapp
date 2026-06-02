import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, FlatList } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';
import { getMockTests, MockTest } from '../data/seeder';
import { CardApple } from '../components/CardApple';
import { ButtonApple } from '../components/ButtonApple';
import { useAppContext } from '../hooks/useAppContext';

export const MockTestReviewScreen: React.FC<{ navigation: any, route: any }> = ({ navigation, route }) => {
  const { theme } = useAppContext();
  const { testId, score, userAnswers } = route.params;
  const [test, setTest] = useState<MockTest | null>(null);

  const isDark = theme === 'dark';

  useEffect(() => {
    const rawTests = getMockTests();
    const currentTest = rawTests.find(t => t.id === testId);
    if (currentTest) setTest(currentTest);
  }, [testId]);

  if (!test) return null;

  const renderReviewItem = ({ item, index }: { item: any, index: number }) => {
    const userAnswer = userAnswers[item.id];
    const isCorrect = userAnswer === item.answer;

    return (
      <CardApple isDark={isDark} style={styles.reviewCard}>
        <View style={styles.cardHeader}>
          <Text style={styles.sectionLabel}>CÂU HỎI {index + 1}</Text>
          <View style={[styles.statusBadge, isCorrect ? styles.correctBadge : styles.wrongBadge]}>
            <Text style={[styles.statusText, isCorrect ? styles.correctText : styles.wrongText]}>
              {isCorrect ? 'ĐÚNG' : 'SAI'}
            </Text>
          </View>
        </View>

        <Text style={[styles.questionText, isDark ? styles.textDark : styles.textLight]}>
          {item.question}
        </Text>

        <View style={styles.answersColumn}>
          <View style={styles.answerRow}>
            <Text style={styles.answerLabel}>Đã trả lời: </Text>
            <Text style={[styles.answerValue, isCorrect ? styles.correctText : styles.wrongText]}>
              {userAnswer || 'Chưa trả lời'}
            </Text>
          </View>
          {!isCorrect && (
            <View style={styles.answerRow}>
              <Text style={styles.answerLabel}>Đáp án đúng: </Text>
              <Text style={[styles.answerValue, styles.correctText]}>
                {item.answer}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.explanationBox}>
          <Text style={styles.explanationTitle}>Giải thích chi tiết:</Text>
          <Text style={styles.explanationContent}>{item.explanation}</Text>
        </View>
      </CardApple>
    );
  };

  return (
    <View style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}>
      {/* HEADER SECTION */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, isDark ? styles.textDark : styles.textLight]}>Kết Quả Đánh Giá</Text>
      </View>

      <FlatList
        data={test.questions}
        keyExtractor={(item) => item.id}
        renderItem={renderReviewItem}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          /* EXAM HIGHLIGHT OVERVIEW CARD */
          <CardApple isDark={isDark} style={styles.overviewCard}>
            <Text style={styles.overviewEmoji}>🏆</Text>
            <Text style={[styles.overviewTitle, isDark ? styles.textDark : styles.textLight]}>Bài thi thử hoàn thành!</Text>
            <View style={styles.scoreRow}>
              <Text style={styles.scoreValue}>{score}</Text>
              <Text style={styles.scoreMax}>/100 Điểm</Text>
            </View>
            <Text style={styles.reviewDesc}>
              {score >= 80 ? 'Cực kỳ xuất sắc! Bạn đang ở trình độ TOEIC A2-B1 rất vững chắc.' : 'Hãy dành chút thời gian đối chiếu các câu sai bên dưới và ôn tập củng cố thêm nhé.'}
            </Text>
          </CardApple>
        }
        ListFooterComponent={
          <View style={styles.footer}>
            <ButtonApple
              title="QUAY LẠI PHÒNG ĐỀ"
              variant="green"
              onPress={() => navigation.navigate('MainTabs', { screen: 'Thi thử' })}
              style={styles.doneBtn}
            />
          </View>
        }
        contentContainerStyle={styles.listContent}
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
    paddingBottom: 16,
    borderBottomWidth: 1.5,
    borderColor: '#E5E5EA',
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
  },
  listContent: {
    padding: 16,
    gap: 16,
  },
  overviewCard: {
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  overviewEmoji: {
    fontSize: 54,
    marginBottom: 10,
  },
  overviewTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 20,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginVertical: 12,
  },
  scoreValue: {
    fontFamily: FONTS.extraBold,
    fontSize: 48,
    color: COLORS.duoGreen,
  },
  scoreMax: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    color: '#8E8E93',
    marginLeft: 4,
  },
  reviewDesc: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 18,
  },
  reviewCard: {
    padding: 18,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionLabel: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: '#8E8E93',
    letterSpacing: 1,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
  },
  correctBadge: {
    backgroundColor: '#EBFCE5',
    borderColor: COLORS.duoGreen,
  },
  wrongBadge: {
    backgroundColor: '#FFE8E8',
    borderColor: COLORS.duoRed,
  },
  statusText: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    letterSpacing: 0.5,
  },
  correctText: {
    color: COLORS.duoGreen,
  },
  wrongText: {
    color: COLORS.duoRed,
  },
  questionText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 14,
  },
  answersColumn: {
    gap: 6,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
    marginBottom: 12,
  },
  answerRow: {
    flexDirection: 'row',
  },
  answerLabel: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: '#686868',
  },
  answerValue: {
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  explanationBox: {
    backgroundColor: '#F2F2F7',
    borderRadius: 10,
    padding: 12,
  },
  explanationTitle: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.duoBlue,
    marginBottom: 4,
  },
  explanationContent: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: '#3A3A3C',
    lineHeight: 18,
  },
  footer: {
    marginTop: 16,
    marginBottom: 32,
  },
  doneBtn: {
    width: '100%',
  },
  textLight: {
    color: COLORS.textLight,
  },
  textDark: {
    color: COLORS.textDark,
  },
});
export default MockTestReviewScreen;
