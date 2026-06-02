import React, { useState, useEffect, useCallback } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View, Modal, Dimensions, ScrollView } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';
import { db } from '../database/db';
import { Word } from '../data/seeder';
import { InputApple } from '../components/InputApple';
import { TopicPills } from '../components/TopicPills';
import { DifficultyPills } from '../components/DifficultyPills';
import { AudioButton } from '../components/AudioButton';
import { ButtonApple } from '../components/ButtonApple';
import { useAppContext } from '../hooks/useAppContext';
import { VoiceService } from '../services/VoiceService';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const TOPICS = ['All', 'Office', 'Travel', 'Business', 'Shopping', 'Dining', 'Personnel', 'Finance', 'Marketing', 'Customer Service', 'Negotiation'];

export const VocabularyScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState(0);
  const [words, setWords] = useState<Word[]>([]);
  const [selectedWord, setSelectedWord] = useState<Word | null>(null);
  const [isDetailVisible, setIsDetailVisible] = useState(false);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const isDark = theme === 'dark';

  const loadWords = useCallback(async (reset = false) => {
    if (loading) return;
    setLoading(true);
    try {
      const offset = reset ? 0 : page * 30;
      const results = await db.getWords({
        topic: selectedTopic,
        difficulty: selectedDifficulty,
        searchQuery,
        offset,
        limit: 30,
      });

      if (reset) {
        setWords(results);
        setPage(1);
        setHasMore(results.length === 30);
      } else {
        setWords(prev => [...prev, ...results]);
        setPage(prev => prev + 1);
        setHasMore(results.length === 30);
      }
    } catch (e) {
      console.warn('Failed querying word database:', e);
    } finally {
      setLoading(false);
    }
  }, [selectedTopic, selectedDifficulty, searchQuery, page, loading]);

  useEffect(() => {
    loadWords(true);
  }, [selectedTopic, selectedDifficulty, searchQuery]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('blur', () => {
      VoiceService.stop();
      setIsDetailVisible(false);
    });
    return unsubscribe;
  }, [navigation]);

  const handleWordSelect = (word: Word) => {
    setSelectedWord(word);
    setIsDetailVisible(true);
  };

  const renderWordItem = ({ item }: { item: Word }) => {
    return (
      <TouchableOpacity
        style={[styles.wordItem, isDark ? styles.itemDark : styles.itemLight]}
        onPress={() => handleWordSelect(item)}
        activeOpacity={0.7}
      >
        <View style={styles.wordLeft}>
          <Text style={[styles.wordText, isDark ? styles.textDark : styles.textLight]}>{item.word}</Text>
          <Text style={styles.phoneticText}>{item.phonetic}</Text>
        </View>
        <View style={styles.wordRight}>
          <Text style={styles.meaningText} numberOfLines={1}>{item.meaning}</Text>
          <View style={styles.badgeRow}>
            <Text style={styles.posBadgeText}>{item.partOfSpeech}</Text>
            <Text style={styles.topicBadge}>{item.topic}</Text>
            <Text style={styles.diffBadge}>⭐ {item.difficulty}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}>
      {/* SEARCH HEADER */}
      <View style={styles.header}>
        <Text style={[styles.title, isDark ? styles.textDark : styles.textLight]}>Từ Điển Từ Vựng</Text>
        <InputApple
          placeholder="Tìm từ vựng, nghĩa, từ đồng nghĩa..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          isDark={isDark}
          style={styles.searchInput}
        />
      </View>

      {/* FILTER TOPIC PILLS */}
      <TopicPills
        topics={TOPICS}
        selectedTopic={selectedTopic}
        onSelectTopic={setSelectedTopic}
        style={styles.pills}
      />

      {/* DIFFICULTY STAR Badges FILTER */}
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

      {/* CATALOG CATALOG LIST */}
      <FlatList
        data={words}
        keyExtractor={(item) => item.id}
        renderItem={renderWordItem}
        contentContainerStyle={styles.listContent}
        onEndReached={() => {
          if (hasMore) loadWords(false);
        }}
        onEndReachedThreshold={0.3}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Không tìm thấy từ vựng nào khớp với bộ lọc.</Text>
          </View>
        }
      />

      {/* DETAIL DICTIONARY BOTTOM SHEET (MODAL VIEW) */}
      <Modal
        visible={isDetailVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsDetailVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.modalCloseArea} onPress={() => setIsDetailVisible(false)} />
          <View style={[styles.sheetContainer, isDark ? styles.sheetDark : styles.sheetLight]}>
            {selectedWord && (
              <View style={styles.sheetContent}>
                <View style={styles.sheetHeader}>
                  <View style={styles.dragBar} />
                  <TouchableOpacity style={styles.closeBtn} onPress={() => setIsDetailVisible(false)}>
                    <Text style={styles.closeText}>✖️</Text>
                  </TouchableOpacity>
                </View>

                {/* Primary specs */}
                <View style={styles.sheetTitleRow}>
                  <View style={styles.titleLeft}>
                    <Text style={[styles.sheetWord, isDark ? styles.textDark : styles.textLight]}>{selectedWord.word}</Text>
                    <Text style={styles.sheetPhonetic}>{selectedWord.phonetic}</Text>
                  </View>
                  <AudioButton text={selectedWord.word} size={54} />
                </View>

                <View style={styles.divider} />

                {/* Stars and categories */}
                <View style={styles.sheetDetailsRow}>
                  <DifficultyPills difficulty={selectedWord.difficulty} />
                  <View style={styles.posSheetBadge}>
                    <Text style={styles.posSheetText}>{selectedWord.partOfSpeech}</Text>
                  </View>
                  <View style={styles.tagBadge}>
                    <Text style={styles.tagText}>{selectedWord.topic.toUpperCase()}</Text>
                  </View>
                </View>

                {/* Translations */}
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>ĐỊNH NGHĨA</Text>
                  <Text style={styles.detailMeaning}>{selectedWord.meaning}</Text>
                </View>

                {/* Examples */}
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>VÍ DỤ MINH HỌA</Text>
                  <Text style={[styles.detailExample, isDark ? styles.textDark : styles.textLight]}>
                    "{selectedWord.example}"
                  </Text>
                </View>

                {/* Synonyms/Antonyms */}
                {(selectedWord.synonym !== 'None' || selectedWord.antonym !== 'None') && (
                  <View style={styles.relationsRow}>
                    {selectedWord.synonym !== 'None' && (
                      <View style={styles.relBox}>
                        <Text style={styles.detailLabel}>TỪ ĐỒNG NGHĨA</Text>
                        <Text style={[styles.relText, isDark ? styles.textDark : styles.textLight]}>{selectedWord.synonym}</Text>
                      </View>
                    )}
                    {selectedWord.antonym !== 'None' && (
                      <View style={styles.relBox}>
                        <Text style={styles.detailLabel}>TỪ TRÁI NGHĨA</Text>
                        <Text style={[styles.relText, isDark ? styles.textDark : styles.textLight]}>{selectedWord.antonym}</Text>
                      </View>
                    )}
                  </View>
                )}

                <ButtonApple
                  title="ĐÓNG"
                  variant="secondary"
                  onPress={() => setIsDetailVisible(false)}
                  style={styles.sheetCloseBtn}
                />
              </View>
            )}
          </View>
        </View>
      </Modal>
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
  },
  title: {
    fontFamily: FONTS.extraBold,
    fontSize: 22,
    marginBottom: 10,
  },
  searchInput: {
    marginBottom: 4,
  },
  pills: {
    marginVertical: 4,
  },
  difficultyFilterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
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
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
    gap: 10,
  },
  wordItem: {
    flexDirection: 'row',
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    elevation: 1,
    shadowColor: COLORS.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  itemLight: {
    backgroundColor: '#FFFFFF',
    borderColor: COLORS.borderLight,
  },
  itemDark: {
    backgroundColor: '#2C2C2E',
    borderColor: COLORS.borderDark,
  },
  wordLeft: {
    flex: 1.2,
  },
  wordRight: {
    flex: 1.8,
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  wordText: {
    fontFamily: FONTS.extraBold,
    fontSize: 18,
  },
  phoneticText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.duoBlue,
    marginTop: 4,
  },
  meaningText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.duoGreen,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
  },
  topicBadge: {
    backgroundColor: '#EBFCE5',
    color: COLORS.duoGreen,
    fontFamily: FONTS.bold,
    fontSize: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  diffBadge: {
    backgroundColor: '#FFE8E8',
    color: COLORS.duoRed,
    fontFamily: FONTS.bold,
    fontSize: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  posBadgeText: {
    backgroundColor: '#EBFCE5',
    color: COLORS.duoGreen,
    fontFamily: FONTS.bold,
    fontSize: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
  },
  textLight: {
    color: COLORS.textLight,
  },
  textDark: {
    color: COLORS.textDark,
  },
  // Modal layout styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalCloseArea: {
    flex: 1,
  },
  sheetContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: SCREEN_HEIGHT * 0.78,
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  sheetLight: {
    backgroundColor: '#FFFFFF',
  },
  sheetDark: {
    backgroundColor: '#1C1C1E',
  },
  sheetContent: {
    width: '100%',
  },
  sheetHeader: {
    alignItems: 'center',
    position: 'relative',
    height: 36,
  },
  dragBar: {
    width: 36,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#C7C7CC',
    marginTop: 10,
  },
  closeBtn: {
    position: 'absolute',
    right: 0,
    top: 6,
  },
  closeText: {
    fontSize: 16,
  },
  sheetTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  titleLeft: {
    flex: 1,
  },
  sheetWord: {
    fontFamily: FONTS.extraBold,
    fontSize: 28,
  },
  sheetPhonetic: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.duoBlue,
    marginTop: 4,
  },
  divider: {
    height: 1.5,
    backgroundColor: '#E5E5EA',
    marginBottom: 16,
  },
  sheetDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  tagBadge: {
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C7C7CC',
  },
  tagText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: '#8E8E93',
  },
  posSheetBadge: {
    backgroundColor: '#FFE8E8',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.duoRed,
  },
  posSheetText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.duoRed,
  },
  detailSection: {
    marginBottom: 18,
  },
  detailLabel: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: '#8E8E93',
    letterSpacing: 1,
    marginBottom: 6,
  },
  detailMeaning: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    color: COLORS.duoGreen,
  },
  detailExample: {
    fontFamily: FONTS.medium,
    fontSize: 15,
    fontStyle: 'italic',
    lineHeight: 22,
  },
  relationsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  relBox: {
    flex: 1,
  },
  relText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
  },
  sheetCloseBtn: {
    marginTop: 10,
  },
});
export default VocabularyScreen;
