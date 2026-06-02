import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Animated, PanResponder, Dimensions, TouchableOpacity } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';
import { db } from '../database/db';
import { Word } from '../data/seeder';
import { FlashCard } from '../components/FlashCard';
import { ButtonApple } from '../components/ButtonApple';
import { ProgressBar } from '../components/ProgressBar';
import { useAppContext } from '../hooks/useAppContext';
import { VoiceService } from '../services/VoiceService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.35;

export const LearnScreen: React.FC<{ navigation: any, route: any }> = ({ navigation, route }) => {
  const { addXp, incrementWordsLearned, theme } = useAppContext();
  const [words, setWords] = useState<Word[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [xpEarned, setXpEarned] = useState(0);

  const position = useRef(new Animated.ValueXY()).current;
  const isDark = theme === 'dark';

  useEffect(() => {
    const loadVocab = async () => {
      try {
        setLoading(true);
        let list: Word[] = [];

        // Check if reviewing weak or review items
        if (route.params?.mode === 'review') {
          list = await db.getWordsToReview();
        }

        // Search specific word
        if (route.params?.searchWord) {
          const matched = await db.getWords({ limit: 1550 });
          const idx = matched.findIndex(w => w.word.toLowerCase() === route.params.searchWord.toLowerCase());
          if (idx !== -1) {
            list = [matched[idx], ...matched.filter((_, i) => i !== idx)];
          }
        }

        // Default: fetch 10 random unlearned words
        if (list.length === 0) {
          const raw = await db.getWords({ limit: 100 });
          list = raw.slice(0, 10);
        }

        setWords(list);
        setCurrentIndex(0);
        setXpEarned(0);
      } catch (e) {
        console.warn('Failed loading flashcards:', e);
      } finally {
        setLoading(false);
      }
    };

    const unsubscribeFocus = navigation.addListener('focus', loadVocab);
    const unsubscribeBlur = navigation.addListener('blur', () => {
      VoiceService.stop();
    });
    loadVocab();
    return () => {
      unsubscribeFocus();
      unsubscribeBlur();
    };
  }, [navigation, route.params]);

  // SWIPE PAN RESPONDER SETUP
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (event, gesture) => {
        position.setValue({ x: gesture.dx, y: gesture.dy });
      },
      onPanResponderRelease: (event, gesture) => {
        if (gesture.dx > SWIPE_THRESHOLD) {
          forceSwipe('right');
        } else if (gesture.dx < -SWIPE_THRESHOLD) {
          forceSwipe('left');
        } else {
          resetPosition();
        }
      },
    })
  ).current;

  const resetPosition = () => {
    Animated.spring(position, {
      toValue: { x: 0, y: 0 },
      useNativeDriver: true,
      friction: 5,
    }).start();
  };

  const forceSwipe = (direction: 'right' | 'left') => {
    const x = direction === 'right' ? SCREEN_WIDTH + 100 : -SCREEN_WIDTH - 100;
    Animated.timing(position, {
      toValue: { x, y: 0 },
      duration: 250,
      useNativeDriver: true,
    }).start(() => onSwipeComplete(direction));
  };

  const onSwipeComplete = (direction: 'right' | 'left') => {
    const currentWord = words[currentIndex];
    const isLearned = direction === 'right';

    // OPTIMISTIC UPDATE: Shift cards synchronously to prevent stutters or lags!
    setCurrentIndex(prev => prev + 1);
    position.setValue({ x: 0, y: 0 });

    // heavy database persistence runs asynchronously in the background
    (async () => {
      try {
        await db.markWordLearned(currentWord.id, isLearned);

        if (isLearned) {
          setXpEarned(prev => prev + 15);
          await addXp(15);
          await incrementWordsLearned(1);
        }
      } catch (e) {
        console.warn('Failed updating Spaced Repetition logs in background:', e);
      }
    })();
  };

  const getCardStyle = () => {
    const rotate = position.x.interpolate({
      inputRange: [-SCREEN_WIDTH * 1.5, 0, SCREEN_WIDTH * 1.5],
      outputRange: ['-30deg', '0deg', '30deg'],
    });

    return {
      transform: [
        { translateX: position.x },
        { translateY: position.y },
        { rotate }
      ],
    };
  };

  const renderCardStack = () => {
    if (currentIndex >= words.length) {
      return (
        <View style={styles.successContainer}>
          <Text style={styles.successIcon}>🎉</Text>
          <Text style={[styles.successTitle, isDark ? styles.textDark : styles.textLight]}>Tuyệt vời!</Text>
          <Text style={styles.successDesc}>Bạn đã hoàn thành phiên học từ vựng này.</Text>
          
          <View style={styles.xpCard}>
            <Text style={styles.xpCardText}>+ {xpEarned} XP</Text>
          </View>

          <ButtonApple
            title="HỌC TIẾP"
            variant="green"
            onPress={() => {
              setCurrentIndex(0);
              setXpEarned(0);
              navigation.replace('MainTabs', { screen: 'Học' });
            }}
            style={styles.backBtn}
          />
          <ButtonApple
            title="DANH SÁCH TỪ VỰNG"
            variant="blue"
            onPress={() => navigation.navigate('Học', { screen: 'VocabularyScreen' })}
            style={styles.backBtn}
          />
        </View>
      );
    }

    // Get only the currently visible top 3 cards to avoid React Native null rendering bugs
    const visibleWords = words.slice(currentIndex, currentIndex + 3);

    // Render cards backwards so top card is swipeable
    return visibleWords.map((word, offsetIndex) => {
      const index = currentIndex + offsetIndex;
      const stackOffset = index - currentIndex;

      if (index === currentIndex) {
        return (
          <Animated.View
            key={word.id}
            style={[styles.swipeCard, getCardStyle()]}
            {...panResponder.panHandlers}
          >
            <FlashCard
              word={word.word}
              phonetic={word.phonetic}
              meaning={word.meaning}
              example={word.example}
              synonym={word.synonym}
              antonym={word.antonym}
              partOfSpeech={word.partOfSpeech}
            />
          </Animated.View>
        );
      }

      // Base stacked cards beneath top card
      return (
        <Animated.View
          key={word.id}
          style={[
            styles.swipeCard,
            styles.underCard,
            {
              top: stackOffset * 10,
              transform: [{ scale: 1 - stackOffset * 0.05 }],
              zIndex: -index,
              opacity: 0.8,
            },
          ]}
        >
          <View style={styles.stubCard} />
        </Animated.View>
      );
    }).reverse();
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.center, isDark ? styles.bgDark : styles.bgLight]}>
        <Text style={[styles.loadingText, isDark ? styles.textDark : styles.textLight]}>Đang tải thẻ học...</Text>
      </View>
    );
  }

  if (words.length === 0) {
    return (
      <View style={[styles.container, styles.center, isDark ? styles.bgDark : styles.bgLight]}>
        <Text style={styles.successIcon}>✨</Text>
        <Text style={[styles.noWordsText, isDark ? styles.textDark : styles.textLight]}>Không có từ vựng nào cần ôn tập!</Text>
        <ButtonApple
          title="DANH SÁCH TỪ"
          variant="blue"
          onPress={() => navigation.navigate('Học', { screen: 'VocabularyScreen' })}
          style={styles.stubBtn}
        />
      </View>
    );
  }

  const currentProgress = words.length > 0 ? currentIndex / words.length : 0;

  return (
    <View style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}>
      {/* HEADER PROGRESS */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate('Trang chủ')}>
          <Text style={styles.backArrow}>✖️</Text>
        </TouchableOpacity>
        <ProgressBar progress={currentProgress} color={COLORS.duoGreen} style={styles.progress} />
        <Text style={styles.countText}>{currentIndex}/{words.length}</Text>
      </View>

      {/* SWIPE ARENA */}
      <View style={styles.cardArea}>
        {renderCardStack()}
      </View>

      {/* FOOTER INSTRUCTIONS */}
      {currentIndex < words.length && (
        <View style={styles.footer}>
          <TouchableOpacity onPress={() => forceSwipe('left')} style={[styles.footerBtn, styles.leftBtn]}>
            <Text style={[styles.footerBtnText, styles.leftBtnText]}>✕ CHƯA THUỘC</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => forceSwipe('right')} style={[styles.footerBtn, styles.rightBtn]}>
            <Text style={[styles.footerBtnText, styles.rightBtnText]}>✓ ĐÃ THUỘC</Text>
          </TouchableOpacity>
        </View>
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
  center: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    fontFamily: FONTS.bold,
    fontSize: 16,
  },
  noWordsText: {
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  stubBtn: {
    width: 200,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 16,
  },
  backArrow: {
    fontSize: 16,
    marginRight: 16,
    color: '#8E8E93',
  },
  progress: {
    flex: 1,
  },
  countText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: '#8E8E93',
    marginLeft: 16,
    width: 44,
    textAlign: 'right',
  },
  cardArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'stretch',
    position: 'relative',
  },
  swipeCard: {
    position: 'absolute',
    left: 20,
    right: 20,
    zIndex: 1,
  },
  underCard: {
    zIndex: 0,
  },
  stubCard: {
    height: 380,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#E5E5EA',
    backgroundColor: '#FFFFFF',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 24,
    paddingBottom: 40,
    gap: 16,
  },
  footerBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  leftBtn: {
    backgroundColor: 'transparent',
    borderColor: COLORS.duoRed,
    borderWidth: 1.5,
  },
  rightBtn: {
    backgroundColor: 'transparent',
    borderColor: '#3A8200',
    borderWidth: 1.5,
  },
  footerBtnText: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    letterSpacing: 0.5,
  },
  leftBtnText: {
    color: COLORS.duoRed,
  },
  rightBtnText: {
    color: '#3A8200',
  },
  successContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    padding: 16,
  },
  successIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  successTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 28,
  },
  successDesc: {
    fontFamily: FONTS.medium,
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  xpCard: {
    backgroundColor: COLORS.duoBlue,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    borderBottomWidth: 4,
    borderColor: '#1890CA',
    marginBottom: 32,
  },
  xpCardText: {
    fontFamily: FONTS.extraBold,
    fontSize: 20,
    color: '#FFFFFF',
  },
  backBtn: {
    width: '100%',
    marginBottom: 12,
  },
  textLight: {
    color: COLORS.textLight,
  },
  textDark: {
    color: COLORS.textDark,
  },
});
export default LearnScreen;
