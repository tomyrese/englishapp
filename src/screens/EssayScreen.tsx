import React, { useState, useEffect } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';
import { getEssaySamples, EssaySample } from '../data/seeder';
import { CardApple } from '../components/CardApple';
import { ButtonApple } from '../components/ButtonApple';
import { AudioButton } from '../components/AudioButton';
import { useAppContext } from '../hooks/useAppContext';
import { VoiceService } from '../services/VoiceService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { InputApple } from '../components/InputApple';

export const EssayScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useAppContext();
  const [essays, setEssays] = useState<EssaySample[]>([]);
  const [selectedEssay, setSelectedEssay] = useState<EssaySample | null>(null);
  
  // Filtering states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState(0);

  // Tabs: 'english' or 'vietnamese'
  const [activeTab, setActiveTab] = useState<'english' | 'vietnamese'>('english');
  const [favorites, setFavorites] = useState<string[]>([]);

  const isDark = theme === 'dark';

  useEffect(() => {
    setEssays(getEssaySamples());
    loadFavorites();

    const unsubscribe = navigation.addListener('blur', () => {
      VoiceService.stop();
    });

    return unsubscribe;
  }, [navigation]);

  const loadFavorites = async () => {
    try {
      const stored = await AsyncStorage.getItem('vdb_favorite_essays');
      if (stored) setFavorites(JSON.parse(stored));
    } catch (e) {
      console.warn('Failed loading favorites:', e);
    }
  };

  const toggleFavorite = async (id: string) => {
    try {
      let updated = [...favorites];
      if (updated.includes(id)) {
        updated = updated.filter(f => f !== id);
      } else {
        updated.push(id);
      }
      setFavorites(updated);
      await AsyncStorage.setItem('vdb_favorite_essays', JSON.stringify(updated));
    } catch (e) {
      console.warn('Failed updating favorites:', e);
    }
  };

  const handleSelectEssay = (essay: EssaySample) => {
    setSelectedEssay(essay);
    setActiveTab('english');
  };

  const renderEssayItem = ({ item }: { item: EssaySample }) => {
    const isFav = favorites.includes(item.id);
    return (
      <TouchableOpacity onPress={() => handleSelectEssay(item)} activeOpacity={0.7} style={styles.listItem}>
        <CardApple isDark={isDark} style={styles.essayCard}>
          <View style={styles.essayHeader}>
            <Text style={[styles.essayTitle, isDark ? styles.textDark : styles.textLight]} numberOfLines={1}>
              {item.title}
            </Text>
            <TouchableOpacity onPress={() => toggleFavorite(item.id)} style={styles.favIconBox}>
              <Text style={styles.favText}>{isFav ? '❤️' : '🤍'}</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.essayBadgeRow}>
            <Text style={styles.topicLabel}>{item.topic.toUpperCase()}</Text>
            <Text style={styles.diffBadge}>⭐ Độ khó: {item.difficulty}</Text>
          </View>
          <Text style={styles.snippetText} numberOfLines={2}>
            {item.content}
          </Text>
        </CardApple>
      </TouchableOpacity>
    );
  };

  const filteredEssays = essays.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDiff = selectedDifficulty === 0 || item.difficulty === selectedDifficulty;
    return matchesSearch && matchesDiff;
  });

  return (
    <View style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}>
      {/* HEADER SECTION */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => selectedEssay ? setSelectedEssay(null) : navigation.goBack()} style={styles.modernBackBtn}>
          <Text style={styles.modernBackText}>‹</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, isDark ? styles.textDark : styles.textLight]} numberOfLines={1}>
          {selectedEssay ? selectedEssay.title : 'Văn Mẫu TOEIC'}
        </Text>
      </View>

      {!selectedEssay ? (
        <>
          {/* SEARCH INPUT */}
          <View style={styles.searchContainer}>
            <InputApple
              placeholder="Tìm kiếm bài văn mẫu..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              isDark={isDark}
            />
          </View>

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

      {selectedEssay ? (
        /* DUAL TRANSLATION TABS SCREEN */
        <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.detailContent} showsVerticalScrollIndicator={false}>
          <CardApple isDark={isDark} style={styles.card}>
            <View style={styles.essayDetailHeader}>
              <Text style={styles.sectionLabel}>BÀI VĂN MẪU (MODEL ESSAY)</Text>
              <TouchableOpacity onPress={() => toggleFavorite(selectedEssay.id)}>
                <Text style={styles.detailFavText}>
                  {favorites.includes(selectedEssay.id) ? '❤️ Đã lưu' : '🤍 Lưu'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* TAB SELECTOR */}
            <View style={styles.tabsRow}>
              <TouchableOpacity
                onPress={() => setActiveTab('english')}
                style={[styles.tabBtn, activeTab === 'english' && styles.tabActive]}
              >
                <Text style={[styles.tabText, activeTab === 'english' && styles.tabTextActive]}>ENGLISH</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setActiveTab('vietnamese')}
                style={[styles.tabBtn, activeTab === 'vietnamese' && styles.tabActive]}
              >
                <Text style={[styles.tabText, activeTab === 'vietnamese' && styles.tabTextActive]}>TIẾNG VIỆT</Text>
              </TouchableOpacity>
            </View>

            {/* CONTENT AREA WITH AUDIO TRIGGERS PER SENTENCE */}
            <View style={styles.contentBox}>
              {activeTab === 'english' ? (
                /* ENGLISH COMPOSER WITH SPEAKER TRIGGERS FOR EVERY SENTENCE */
                selectedEssay.content.split('.').map((sentence, idx) => {
                  const cleanS = sentence.trim();
                  if (!cleanS) return null;
                  return (
                    <View key={idx} style={styles.sentenceRow}>
                      <Text style={[styles.sentenceText, isDark ? styles.textDark : styles.textLight]}>
                        {cleanS}.
                      </Text>
                      <AudioButton text={cleanS} size={36} />
                    </View>
                  );
                })
              ) : (
                <Text style={[styles.translationText, isDark ? styles.textDark : styles.textLight]}>
                  {selectedEssay.translation}
                </Text>
              )}
            </View>
          </CardApple>

          {/* ESSAY HIGHLIGHT VOCAB */}
          <CardApple isDark={isDark} style={styles.card}>
            <Text style={styles.sectionLabel}>TỪ VỰNG THEN CHỐT</Text>
            <View style={styles.vocabTagsRow}>
              {selectedEssay.vocabulary.map((vocab) => (
                <View key={vocab} style={styles.vocabTag}>
                  <Text style={styles.vocabTagText}>{vocab}</Text>
                </View>
              ))}
            </View>
          </CardApple>

          {/* ESSAY HIGHLIGHT GRAMMAR */}
          <CardApple isDark={isDark} style={styles.card}>
            <Text style={styles.sectionLabel}>CẤU TRÚC NGỮ PHÁP HAY</Text>
            {selectedEssay.grammarPoints.map((pt, idx) => (
              <View key={idx} style={styles.grammarPt}>
                <Text style={styles.grammarPtBullet}>🔑</Text>
                <Text style={[styles.grammarPtText, isDark ? styles.textDark : styles.textLight]}>{pt}</Text>
              </View>
            ))}
          </CardApple>
        </ScrollView>
      ) : (
        /* ESSAYS MAIN LIST */
        <FlatList
          data={filteredEssays}
          keyExtractor={(item) => item.id}
          renderItem={renderEssayItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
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
  essayCard: {
    padding: 16,
  },
  essayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  essayTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    flex: 1,
  },
  favIconBox: {
    padding: 4,
    marginLeft: 12,
  },
  favText: {
    fontSize: 16,
  },
  topicLabel: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    color: COLORS.duoBlue,
    marginBottom: 8,
  },
  snippetText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: '#8E8E93',
    lineHeight: 18,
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
  essayDetailHeader: {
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
  detailFavText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.duoRed,
  },
  tabsRow: {
    flexDirection: 'row',
    borderWidth: 2,
    borderColor: '#E5E5EA',
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 20,
  },
  tabBtn: {
    flex: 1,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  tabActive: {
    backgroundColor: COLORS.duoBlue,
  },
  tabText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: '#686868',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  contentBox: {
    gap: 14,
  },
  sentenceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
    gap: 16,
  },
  sentenceText: {
    fontFamily: FONTS.medium,
    fontSize: 15,
    lineHeight: 22,
    flex: 1,
  },
  translationText: {
    fontFamily: FONTS.medium,
    fontSize: 15,
    lineHeight: 24,
    color: '#3A3A3C',
  },
  vocabTagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  vocabTag: {
    backgroundColor: '#EBFCE5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.duoGreen,
  },
  vocabTagText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.duoGreen,
  },
  grammarPt: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  grammarPtBullet: {
    fontSize: 16,
    marginRight: 10,
  },
  grammarPtText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    flex: 1,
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
  essayBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
    marginBottom: 8,
  },
  diffBadge: {
    backgroundColor: '#FFE8E8',
    color: COLORS.duoRed,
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
export default EssayScreen;
