import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';
import { getDictationSentences } from '../data/seeder';
import { CardApple } from '../components/CardApple';
import { ButtonApple } from '../components/ButtonApple';
import { InputApple } from '../components/InputApple';
import { AudioButton } from '../components/AudioButton';
import { FeedbackOverlay } from '../components/FeedbackOverlay';
import { useAppContext } from '../hooks/useAppContext';

export const DictationScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { addXp, theme } = useAppContext();
  const [sentences, setSentences] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [isChecked, setIsChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [sessionFinished, setSessionFinished] = useState(false);

  const isDark = theme === 'dark';

  useEffect(() => {
    // Take 5 random dictation sentences
    const raw = getDictationSentences().slice(0, 5);
    setSentences(raw);
  }, []);

  const handleCheck = () => {
    if (sentences.length === 0) return;
    const correctText = sentences[currentIndex].text.trim().toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, '');
    const cleanTyped = typedText.trim().toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, '');
    
    const correct = cleanTyped === correctText;
    setIsCorrect(correct);
    setIsChecked(true);
    setShowFeedback(true);
  };

  const handleContinue = async () => {
    setShowFeedback(false);
    if (isCorrect) {
      await addXp(30);
    }

    if (currentIndex + 1 < sentences.length) {
      setCurrentIndex(prev => prev + 1);
      setTypedText('');
      setIsChecked(false);
    } else {
      setSessionFinished(true);
    }
  };

  // Advanced visually highlighting word discrepancies
  const renderVisualDiff = () => {
    if (sentences.length === 0) return null;
    const correctWords = sentences[currentIndex].text.split(/\s+/);
    const typedWords = typedText.trim().split(/\s+/);

    return (
      <View style={styles.diffContainer}>
        <Text style={styles.diffLabel}>KẾT QUẢ ĐỐI CHIẾU:</Text>
        <View style={styles.wordsRow}>
          {correctWords.map((word: string, idx: number) => {
            const cleanWord = word.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, '');
            const cleanTypedWord = typedWords[idx] ? typedWords[idx].toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, '') : '';
            const isMatch = cleanWord === cleanTypedWord;

            return (
              <View key={idx} style={[styles.diffWordBox, isMatch ? styles.matchBox : styles.missBox]}>
                <Text style={[styles.correctWordText, isMatch ? styles.matchText : styles.missText]}>
                  {word}
                </Text>
                {cleanTypedWord ? (
                  <Text style={styles.typedWordSub}>Bạn viết: {typedWords[idx]}</Text>
                ) : (
                  <Text style={styles.typedWordSub}>Thiếu</Text>
                )}
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  if (sentences.length === 0) return null;

  return (
    <View style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}>
      {/* HEADER SECTION */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.modernBackBtn}>
          <Text style={styles.modernBackText}>‹</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, isDark ? styles.textDark : styles.textLight]}>Chính Tả TOEIC</Text>
      </View>

      {!sessionFinished ? (
        <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <CardApple isDark={isDark} style={styles.card}>
            <View style={styles.metaRow}>
              <Text style={styles.sectionLabel}>NGHE VÀ VIẾT LẠI</Text>
              <Text style={styles.countText}>Câu {currentIndex + 1}/{sentences.length}</Text>
            </View>

            <View style={styles.speakerBox}>
              <AudioButton text={sentences[currentIndex].text} size={70} />
              <Text style={styles.speakerHint}>Bấm loa để nghe phát âm câu tiếng Anh</Text>
            </View>
          </CardApple>

          <CardApple isDark={isDark} style={styles.card}>
            <Text style={styles.sectionLabel}>Ô NHẬP CÂU TRẢ LỜI</Text>
            <InputApple
              placeholder="Nhập chính xác câu bạn vừa nghe được..."
              value={typedText}
              onChangeText={setTypedText}
              isDark={isDark}
              multiline
              numberOfLines={3}
              style={styles.textInput}
              editable={!isChecked}
            />

            {!isChecked ? (
              <ButtonApple
                title="KIỂM TRA CÂU CHÍNH TẢ"
                variant="blue"
                disabled={!typedText.trim()}
                onPress={handleCheck}
              />
            ) : null}
          </CardApple>

          {/* Render visually high fidelity character discrepancies on checking answers */}
          {isChecked && renderVisualDiff()}
        </ScrollView>
      ) : (
        <View style={styles.successContainer}>
          <Text style={styles.successEmoji}>✍️</Text>
          <Text style={[styles.successTitle, isDark ? styles.textDark : styles.textLight]}>Hoàn thành thử thách!</Text>
          <Text style={styles.successDesc}>Khả năng nghe chi tiết và viết lại chính tả của bạn đã tiến bộ vượt trội!</Text>
          <ButtonApple
            title="QUAY LẠI PHÒNG THI"
            variant="green"
            onPress={() => navigation.goBack()}
            style={styles.doneBtn}
          />
        </View>
      )}

      {isChecked && (
        <FeedbackOverlay
          isVisible={showFeedback}
          isCorrect={isCorrect}
          explanation={isCorrect ? 'Tuyệt vời! Viết đúng hoàn toàn chính tả.' : `Câu chính xác: "${sentences[currentIndex].text}"`}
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
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 16,
  },
  card: {
    padding: 20,
  },
  metaRow: {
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
  countText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.duoBlue,
  },
  speakerBox: {
    alignItems: 'center',
    marginVertical: 12,
  },
  speakerHint: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 12,
  },
  textInput: {
    minHeight: 80,
    textAlignVertical: 'top',
    paddingTop: 10,
    marginBottom: 16,
  },
  diffContainer: {
    paddingHorizontal: 4,
  },
  diffLabel: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: '#8E8E93',
    letterSpacing: 1,
    marginBottom: 10,
  },
  wordsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  diffWordBox: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.5,
    minWidth: 70,
  },
  matchBox: {
    backgroundColor: '#EBFCE5',
    borderColor: COLORS.duoGreen,
  },
  missBox: {
    backgroundColor: '#FFE8E8',
    borderColor: COLORS.duoRed,
  },
  correctWordText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
  },
  matchText: {
    color: COLORS.duoGreen,
  },
  missText: {
    color: COLORS.duoRed,
  },
  typedWordSub: {
    fontSize: 9,
    fontFamily: FONTS.medium,
    color: '#8E8E93',
    marginTop: 4,
  },
  successContainer: {
    flex: 1,
    justifyContent: 'center',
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
});
export default DictationScreen;
