import React, { useState, useEffect } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';
import { getReadingPassages, ReadingPassage } from '../data/seeder';
import { CardApple } from '../components/CardApple';
import { ButtonApple } from '../components/ButtonApple';
import { TopicPills } from '../components/TopicPills';
import { FeedbackOverlay } from '../components/FeedbackOverlay';
import { useAppContext } from '../hooks/useAppContext';
import { InputApple } from '../components/InputApple';

const TOPICS = ['All', 'Business', 'Travel', 'Shopping', 'Office', 'Interview'];

export const ReadingScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { addXp, theme } = useAppContext();
  const [passages, setPassages] = useState<ReadingPassage[]>([]);
  const [selectedTopic, setSelectedTopic] = useState('All');
  const [selectedPassage, setSelectedPassage] = useState<ReadingPassage | null>(null);

  // Filtering states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState(0);

  // Comprehension questions states
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);

  const isDark = theme === 'dark';

  useEffect(() => {
    let raw = getReadingPassages();
    if (selectedTopic !== 'All') {
      raw = raw.filter(p => p.topic.toLowerCase() === selectedTopic.toLowerCase());
    }
    if (searchQuery) {
      raw = raw.filter(p => p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                             p.content.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    if (selectedDifficulty > 0) {
      raw = raw.filter(p => p.difficulty === selectedDifficulty);
    }
    setPassages(raw);
  }, [selectedTopic, searchQuery, selectedDifficulty]);

  const handleSelectPassage = (passage: ReadingPassage) => {
    setSelectedPassage(passage);
    setQuestionIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setShowFeedback(false);
    setQuizFinished(false);
  };

  const handleCheckAnswer = () => {
    if (!selectedPassage || !selectedOption) return;
    const currentQ = selectedPassage.questions[questionIndex];
    const correct = selectedOption === currentQ.answer;

    setIsCorrect(correct);
    setIsAnswered(true);
    setShowFeedback(true);
  };

  const handleContinue = async () => {
    setShowFeedback(false);
    if (!selectedPassage) return;

    if (isCorrect) {
      await addXp(25);
    }

    if (questionIndex + 1 < selectedPassage.questions.length) {
      setQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setQuizFinished(true);
    }
  };

  const renderPassageItem = ({ item }: { item: ReadingPassage }) => (
    <TouchableOpacity onPress={() => handleSelectPassage(item)} activeOpacity={0.7} style={styles.listItem}>
      <CardApple isDark={isDark} style={styles.passageCard}>
        <View style={styles.passageHeader}>
          <Text style={styles.passageTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.topicBadge}>{item.topic.toUpperCase()}</Text>
        </View>
        <Text style={styles.passageSnippet} numberOfLines={2}>
          {item.content}
        </Text>
        <Text style={styles.diffText}>⭐ Độ khó: {item.difficulty}/5</Text>
      </CardApple>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}>
      {/* HEADER BAR */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => selectedPassage ? setSelectedPassage(null) : navigation.goBack()} style={styles.modernBackBtn}>
          <Text style={styles.modernBackText}>‹</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, isDark ? styles.textDark : styles.textLight]} numberOfLines={1}>
          {selectedPassage ? selectedPassage.title : 'Luyện Đọc TOEIC'}
        </Text>
      </View>

      {!selectedPassage ? (
        <>
          {/* SEARCH INPUT */}
          <View style={styles.searchContainer}>
            <InputApple
              placeholder="Tìm kiếm bài đọc..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              isDark={isDark}
            />
          </View>

          {/* TOPIC PILLS */}
          <TopicPills
            topics={TOPICS}
            selectedTopic={selectedTopic}
            onSelectTopic={setSelectedTopic}
            style={styles.pills}
          />

          {/* DIFFICULTY FILTER */}
          <View style={styles.difficultyFilterRow}>
            <Text style={styles.filterLabel}>Độ khó:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={styles.diffScroll}>
              {[0, 1, 2, 3, 4, 5].map((diff) => {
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

      {selectedPassage ? (
        /* DOUBLE-PANE READING INTERACTIVE INTERFACE */
        <View style={styles.doublePane}>
          {/* TOP PANE: READING PASSAGE TEXT */}
          <ScrollView style={styles.topPane} contentContainerStyle={styles.paneContent} showsVerticalScrollIndicator>
            <CardApple isDark={isDark} style={styles.paneCard}>
              <Text style={styles.paneLabel}>BÀI ĐỌC (READING PASSAGE)</Text>
              <Text style={[styles.passageContentText, isDark ? styles.textDark : styles.textLight]}>
                {selectedPassage.content}
              </Text>
            </CardApple>
          </ScrollView>

          {/* BOTTOM PANE: COMPREHENSION QUIZ */}
          <View style={styles.bottomPane}>
            {!quizFinished ? (
              <ScrollView contentContainerStyle={styles.paneContent} showsVerticalScrollIndicator={false}>
                <CardApple isDark={isDark} style={styles.paneCard}>
                  <View style={styles.quizHeader}>
                    <Text style={styles.paneLabel}>CÂU HỎI ĐỌC HIỂU</Text>
                    <Text style={styles.countText}>Câu {questionIndex + 1}/{selectedPassage.questions.length}</Text>
                  </View>

                  <Text style={[styles.questionText, isDark ? styles.textDark : styles.textLight]}>
                    {selectedPassage.questions[questionIndex].question}
                  </Text>

                  <View style={styles.optionsList}>
                    {selectedPassage.questions[questionIndex].options.map((opt) => {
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
                      title="KIỂM TRA"
                      variant="blue"
                      disabled={!selectedOption}
                      onPress={handleCheckAnswer}
                    />
                  ) : null}
                </CardApple>
              </ScrollView>
            ) : (
              <View style={styles.successContainer}>
                <Text style={styles.successEmoji}>🎯</Text>
                <Text style={[styles.successTitle, isDark ? styles.textDark : styles.textLight]}>Xuất sắc!</Text>
                <Text style={styles.successDesc}>Bạn đã trả lời đúng toàn bộ câu hỏi hiểu cho bài học này!</Text>
                <ButtonApple
                  title="ĐỌC BÀI KHÁC"
                  variant="green"
                  onPress={() => setSelectedPassage(null)}
                  style={styles.doneBtn}
                />
              </View>
            )}
          </View>
        </View>
      ) : (
        /* PASSAGES DIRECTORY INDEX */
        <FlatList
          data={passages}
          keyExtractor={(item) => item.id}
          renderItem={renderPassageItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {selectedPassage && isAnswered && (
        <FeedbackOverlay
          isVisible={showFeedback}
          isCorrect={isCorrect}
          explanation={isCorrect ? 'Chúc mừng bạn! Câu trả lời hoàn toàn chính xác.' : 'Chưa đúng, hãy thử đối chiếu lại với nội dung của bài đọc nhé.'}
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
  pills: {
    maxHeight: 46,
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  listItem: {
    width: '100%',
  },
  passageCard: {
    padding: 16,
  },
  passageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  passageTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: '#1C1C1E',
    flex: 1,
  },
  topicBadge: {
    backgroundColor: '#E6F8FF',
    color: COLORS.duoBlue,
    fontFamily: FONTS.bold,
    fontSize: 9,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: 10,
  },
  passageSnippet: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: '#8E8E93',
    lineHeight: 18,
    marginBottom: 8,
  },
  diffText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: '#AEAEB2',
  },
  doublePane: {
    flex: 1,
  },
  topPane: {
    flex: 1,
    borderBottomWidth: 1.5,
    borderColor: '#E5E5EA',
  },
  bottomPane: {
    flex: 1.2,
  },
  paneContent: {
    padding: 16,
  },
  paneCard: {
    padding: 16,
    width: '100%',
  },
  paneLabel: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    color: '#8E8E93',
    letterSpacing: 1,
    marginBottom: 8,
  },
  passageContentText: {
    fontFamily: FONTS.medium,
    fontSize: 15,
    lineHeight: 22,
  },
  quizHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  countText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.duoBlue,
  },
  questionText: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    lineHeight: 20,
    marginBottom: 16,
  },
  optionsList: {
    gap: 8,
    marginBottom: 16,
  },
  optionBtn: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 12,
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
    fontSize: 13,
    color: '#1C1C1E',
  },
  optTextSelected: {
    color: COLORS.duoBlue,
  },
  successContainer: {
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
export default ReadingScreen;
