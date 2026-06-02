import React, { useState, useEffect } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';
import { getGrammarLessons, GrammarLesson } from '../data/seeder';
import { CardApple } from '../components/CardApple';
import { ButtonApple } from '../components/ButtonApple';
import { FeedbackOverlay } from '../components/FeedbackOverlay';
import { useAppContext } from '../hooks/useAppContext';
import { InputApple } from '../components/InputApple';

export const GrammarScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { addXp, theme } = useAppContext();
  const [lessons, setLessons] = useState<GrammarLesson[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<GrammarLesson | null>(null);
  
  // Filtering states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState(0);
  
  // Exercise states
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [lessonCompleted, setLessonCompleted] = useState(false);

  const isDark = theme === 'dark';

  useEffect(() => {
    setLessons(getGrammarLessons());
  }, []);

  const handleSelectLesson = (lesson: GrammarLesson) => {
    setSelectedLesson(lesson);
    setExerciseIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setShowFeedback(false);
    setLessonCompleted(false);
  };

  const handleCheckAnswer = () => {
    if (!selectedLesson || !selectedOption) return;
    const currentEx = selectedLesson.exercises[exerciseIndex];
    const correct = selectedOption === currentEx.answer;
    
    setIsCorrect(correct);
    setIsAnswered(true);
    setShowFeedback(true);
  };

  const handleContinue = async () => {
    setShowFeedback(false);
    if (!selectedLesson) return;

    if (isCorrect) {
      await addXp(20);
    }

    if (exerciseIndex + 1 < selectedLesson.exercises.length) {
      setExerciseIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setLessonCompleted(true);
    }
  };

  const renderLessonItem = ({ item }: { item: GrammarLesson }) => (
    <TouchableOpacity onPress={() => handleSelectLesson(item)} activeOpacity={0.7} style={styles.listItem}>
      <CardApple isDark={isDark} style={styles.lessonCard}>
        <View style={styles.lessonRow}>
          <Text style={styles.lessonIcon}>📝</Text>
          <View style={styles.lessonMeta}>
            <Text style={[styles.lessonTitle, isDark ? styles.textDark : styles.textLight]}>{item.title}</Text>
            <View style={styles.lessonBadgeRow}>
              <Text style={styles.lessonDesc}>{item.exercises.length} câu hỏi</Text>
              <Text style={styles.diffBadge}>⭐ Độ khó: {item.difficulty}</Text>
            </View>
          </View>
        </View>
      </CardApple>
    </TouchableOpacity>
  );

  const filteredLessons = lessons.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.explanation.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDiff = selectedDifficulty === 0 || item.difficulty === selectedDifficulty;
    return matchesSearch && matchesDiff;
  });

  return (
    <View style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}>
      {/* HEADER SECTION */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => selectedLesson ? setSelectedLesson(null) : navigation.goBack()} style={styles.modernBackBtn}>
          <Text style={styles.modernBackText}>‹</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, isDark ? styles.textDark : styles.textLight]} numberOfLines={1}>
          {selectedLesson ? selectedLesson.title : 'Ngữ Pháp TOEIC'}
        </Text>
      </View>

      {/* FILTER CONTROLS FOR INDEX VIEW */}
      {!selectedLesson ? (
        <>
          <View style={styles.searchContainer}>
            <InputApple
              placeholder="Tìm kiếm bài học ngữ pháp..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              isDark={isDark}
            />
          </View>

          <View style={styles.difficultyFilterRow}>
            <Text style={styles.filterLabel}>Độ khó:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={styles.diffScroll}>
              {[0, 1, 2, 3].map((diff) => {
                const isSelected = selectedDifficulty === diff;
                return (
                  <TouchableOpacity
                    key={diff}
                    onPress={() => setSelectedDifficulty(diff)}
                    style={[
                      styles.diffFilterPill,
                      isSelected ? styles.diffFilterPillSelected : styles.diffFilterPillUnselected,
                      { marginRight: 8 }
                    ]}
                  >
                    <Text style={[styles.diffFilterText, isSelected ? styles.diffFilterTextSelected : styles.diffFilterTextUnselected]}>
                      {diff === 0 ? 'Tất cả' : `${diff} ⭐`}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </>
      ) : null}

      {/* DISPLAY MASTER LESSON VIEW */}
      {selectedLesson ? (
        <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.detailContent} showsVerticalScrollIndicator={false}>
          {!lessonCompleted ? (
            <>
              {/* LESSON DETAILS SECTION */}
              <CardApple isDark={isDark} style={styles.card}>
                <Text style={styles.sectionLabel}>LÝ THUYẾT BÀI HỌC</Text>
                <Text style={[styles.explanationText, isDark ? styles.textDark : styles.textLight]}>
                  {selectedLesson.explanation}
                </Text>
                <View style={styles.examplesContainer}>
                  <Text style={styles.exampleLabel}>VÍ DỤ TIÊU BIỂU:</Text>
                  {selectedLesson.examples.map((ex, idx) => (
                    <Text key={idx} style={[styles.exampleText, isDark ? styles.textDark : styles.textLight]}>
                      • {ex}
                    </Text>
                  ))}
                </View>
              </CardApple>

              {/* INTEGRATED MINI EXERCISE CHECK */}
              <CardApple isDark={isDark} style={styles.card}>
                <View style={styles.exerciseHeader}>
                  <Text style={styles.sectionLabel}>LUYỆN TẬP BÀI HỌC</Text>
                  <Text style={styles.exCount}>Câu {exerciseIndex + 1}/{selectedLesson.exercises.length}</Text>
                </View>

                <Text style={[styles.questionText, isDark ? styles.textDark : styles.textLight]}>
                  {selectedLesson.exercises[exerciseIndex].question}
                </Text>

                <View style={styles.optionsList}>
                  {selectedLesson.exercises[exerciseIndex].options.map((opt) => {
                    const isCurrent = selectedOption === opt;
                    return (
                      <TouchableOpacity
                        key={opt}
                        onPress={() => !isAnswered && setSelectedOption(opt)}
                        style={[
                          styles.optionBtn,
                          isDark ? styles.optDark : styles.optLight,
                          isCurrent && styles.optSelected,
                        ]}
                        disabled={isAnswered}
                      >
                        <Text style={[styles.optionText, isCurrent && styles.optTextSelected]}>
                          {opt}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {!isAnswered ? (
                  <ButtonApple
                    title="KIỂM TRA ĐÁP ÁN"
                    variant="blue"
                    disabled={!selectedOption}
                    onPress={handleCheckAnswer}
                    style={styles.actionBtn}
                  />
                ) : null}
              </CardApple>
            </>
          ) : (
            <View style={styles.successBox}>
              <Text style={styles.successEmoji}>🏆</Text>
              <Text style={[styles.successTitle, isDark ? styles.textDark : styles.textLight]}>Hoàn thành bài học!</Text>
              <Text style={styles.successDesc}>Bạn đã nghiên cứu xong lý thuyết và vượt qua toàn bộ các thử thách kiểm tra ngữ pháp!</Text>
              <ButtonApple
                title="BÀI HỌC KHÁC"
                variant="green"
                onPress={() => setSelectedLesson(null)}
                style={styles.doneBtn}
              />
            </View>
          )}
        </ScrollView>
      ) : (
        /* LESSONS INDEX SELECTION */
        <FlatList
          data={filteredLessons}
          keyExtractor={(item) => item.id}
          renderItem={renderLessonItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* FEEDBACK BOTTOM OVERLAY */}
      {selectedLesson && isAnswered && (
        <FeedbackOverlay
          isVisible={showFeedback}
          isCorrect={isCorrect}
          explanation={selectedLesson.exercises[exerciseIndex].explanation}
          onContinue={handleContinue}
        />
      )}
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
  backBtn: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.duoBlue,
    marginRight: 12,
  },
  headerTitle: {
    flex: 1,
    fontFamily: FONTS.extraBold,
    fontSize: 16,
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  listItem: {
    width: '100%',
  },
  lessonCard: {
    padding: 14,
  },
  lessonRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lessonIcon: {
    fontSize: 26,
    marginRight: 14,
  },
  lessonMeta: {
    flex: 1,
  },
  lessonTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15,
  },
  lessonDesc: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 4,
  },
  scrollContainer: {
    flex: 1,
  },
  detailContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 16,
  },
  card: {
    padding: 20,
  },
  sectionLabel: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: '#8E8E93',
    letterSpacing: 1,
    marginBottom: 10,
  },
  explanationText: {
    fontFamily: FONTS.medium,
    fontSize: 15,
    lineHeight: 22,
  },
  examplesContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  exampleLabel: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.duoBlue,
    marginBottom: 6,
  },
  exampleText: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 4,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  exCount: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.duoBlue,
  },
  questionText: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 16,
  },
  optionsList: {
    gap: 10,
    marginBottom: 16,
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
  actionBtn: {
    marginTop: 6,
  },
  successBox: {
    alignItems: 'center',
    padding: 32,
  },
  successEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  successTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 24,
  },
  successDesc: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
    marginBottom: 24,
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
  lessonBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  diffBadge: {
    backgroundColor: '#E6F8FF',
    color: COLORS.duoBlue,
    fontFamily: FONTS.bold,
    fontSize: 9,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    marginBottom: 4,
  },
  difficultyFilterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
    marginTop: 4,
  },
  filterLabel: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: '#8E8E93',
    marginRight: 8,
  },
  diffScroll: {
    paddingRight: 16,
  },
  diffFilterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  diffFilterPillSelected: {
    backgroundColor: COLORS.duoBlue,
    borderColor: COLORS.duoBlue,
  },
  diffFilterPillUnselected: {
    backgroundColor: '#FFFFFF',
    borderColor: COLORS.borderLight,
  },
  diffFilterText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
  },
  diffFilterTextSelected: {
    color: '#FFFFFF',
  },
  diffFilterTextUnselected: {
    color: '#686868',
  },
});
export default GrammarScreen;
