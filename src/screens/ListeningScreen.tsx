import React, { useState, useEffect, useRef } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';

import { CardApple } from '../components/CardApple';
import { ButtonApple } from '../components/ButtonApple';
import { VoiceService } from '../services/VoiceService';
import { useAppContext } from '../hooks/useAppContext';
import { db } from '../database/db';
import { InputApple } from '../components/InputApple';

export const ListeningScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { addXp, theme } = useAppContext();
  const [passages, setPassages] = useState<any[]>([]);
  const [selectedPassage, setSelectedPassage] = useState<any | null>(null);

  // Filtering states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState(0);
  
  // Audio playback settings states
  const [rate, setRate] = useState(0.9);
  const [pitch, setPitch] = useState(1.0);
  const [showTranscript, setShowTranscript] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const isDark = theme === 'dark';
  const playTimerRef = useRef<any>(null);

  useEffect(() => {
    const unsubscribe = navigation.addListener('blur', () => {
      VoiceService.stop();
      setIsPlaying(false);
      if (playTimerRef.current) {
        clearTimeout(playTimerRef.current);
        playTimerRef.current = null;
      }
    });

    // Load simple listening dialogues simulated from essay/passages or custom seeder structures
    const rawList = [
      { id: 'lst_001', title: 'Listening Session 1: Business Overview', text: 'Good morning employees. Please listen to our quarterly operations review. Our target is to exceed standard client inquiries and allocate additional resources to ensure success.', difficulty: 2 },
      { id: 'lst_002', title: 'Listening Session 2: Flight Boarding Announcement', text: 'Attention passengers boarding flight 305 to Paris. The departure gate has changed to concourse B, gate 12. Boarding will begin shortly in ten minutes.', difficulty: 3 },
      { id: 'lst_003', title: 'Listening Session 3: Retail Checkout Dialogue', text: 'Thank you for shopping at our corporate outlets. We appreciate your purchase. Please inspect the items carefully. Do you have an active membership invoice card?', difficulty: 2 },
    ];
    setPassages(rawList);

    return unsubscribe;
  }, [navigation]);

  const handleSelectPassage = (item: any) => {
    setSelectedPassage(item);
    setShowTranscript(false);
    setIsPlaying(false);
    VoiceService.stop();
  };

  const handlePlayAudio = async () => {
    if (!selectedPassage) return;
    setIsPlaying(true);
    if (playTimerRef.current) {
      clearTimeout(playTimerRef.current);
    }

    const wordCount = selectedPassage.text.split(' ').filter(Boolean).length;
    const durationMs = Math.max(3000, (wordCount / (2.2 * rate)) * 1000 + 1500);

    try {
      await VoiceService.setRate(rate);
      await VoiceService.setPitch(pitch);
      await VoiceService.speak(selectedPassage.text);
    } catch (e) {
      console.warn('Playback error:', e);
    }

    playTimerRef.current = setTimeout(() => {
      setIsPlaying(false);
    }, durationMs);
  };

  const handleStopAudio = () => {
    VoiceService.stop();
    setIsPlaying(false);
    if (playTimerRef.current) {
      clearTimeout(playTimerRef.current);
      playTimerRef.current = null;
    }
  };

  const adjustRate = async (newRate: number) => {
    setRate(newRate);
    await VoiceService.setRate(newRate);
  };

  const adjustPitch = async (newPitch: number) => {
    setPitch(newPitch);
    await VoiceService.setPitch(newPitch);
  };

  const renderPassageItem = ({ item }: { item: any }) => (
    <TouchableOpacity onPress={() => handleSelectPassage(item)} activeOpacity={0.7} style={styles.listItem}>
      <CardApple isDark={isDark} style={styles.passageCard}>
        <View style={styles.passageHeader}>
          <Text style={[styles.passageTitle, isDark ? styles.textDark : styles.textLight]}>{item.title}</Text>
          <Text style={styles.difficultyBadge}>⭐ {item.difficulty}</Text>
        </View>
        <Text style={styles.descSnippet} numberOfLines={2}>
          {item.text}
        </Text>
      </CardApple>
    </TouchableOpacity>
  );

  const filteredPassages = passages.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.text.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDiff = selectedDifficulty === 0 || item.difficulty === selectedDifficulty;
    return matchesSearch && matchesDiff;
  });

  return (
    <View style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}>
      {/* HEADER SECTION */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => selectedPassage ? setSelectedPassage(null) : navigation.goBack()} style={styles.modernBackBtn}>
          <Text style={styles.modernBackText}>‹</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, isDark ? styles.textDark : styles.textLight]} numberOfLines={1}>
          {selectedPassage ? selectedPassage.title : 'Luyện Nghe TOEIC'}
        </Text>
      </View>

      {!selectedPassage ? (
        <>
          {/* SEARCH INPUT */}
          <View style={styles.searchContainer}>
            <InputApple
              placeholder="Tìm kiếm bài nghe..."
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

      {selectedPassage ? (
        /* LISTENING PLAYER PANEL */
        <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.detailContent} showsVerticalScrollIndicator={false}>
          <CardApple isDark={isDark} style={styles.playerCard}>
            <View style={styles.speakerVisual}>
              <Text style={[styles.speakerEmoji, isPlaying && styles.speakerEmojiPlaying]}>📻</Text>
            </View>

            <View style={styles.controlsRow}>
              {isPlaying ? (
                <ButtonApple
                  title="DỪNG LẠI"
                  variant="red"
                  onPress={handleStopAudio}
                  style={styles.controlBtn}
                />
              ) : (
                <ButtonApple
                  title="PHÁT NGHE"
                  variant="green"
                  onPress={handlePlayAudio}
                  style={styles.controlBtn}
                />
              )}
            </View>
          </CardApple>

          {/* AUDIO CONTROLLER DIALS */}
          <CardApple isDark={isDark} style={styles.card}>
            <Text style={styles.sectionLabel}>CÀI ĐẶT BỘ PHÁT ÂM</Text>
            
            {/* Speed Rate dial */}
            <Text style={[styles.dialTitle, isDark ? styles.textDark : styles.textLight]}>
              Tốc độ đọc: {rate.toFixed(1)}x
            </Text>
            <View style={styles.dialRow}>
              {[0.5, 0.7, 0.9, 1.1, 1.3, 1.5].map((r) => (
                <TouchableOpacity
                  key={r}
                  onPress={() => adjustRate(r)}
                  style={[styles.dialPill, rate === r && styles.dialPillSelected]}
                >
                  <Text style={[styles.dialText, rate === r && styles.dialTextSelected]}>{r}x</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Pitch dial */}
            <Text style={[styles.dialTitle, isDark ? styles.textDark : styles.textLight]}>
              Cao độ phát âm: {pitch.toFixed(1)}
            </Text>
            <View style={styles.dialRow}>
              {[0.8, 1.0, 1.2, 1.4].map((p) => (
                <TouchableOpacity
                  key={p}
                  onPress={() => adjustPitch(p)}
                  style={[styles.dialPill, pitch === p && styles.dialPillSelected]}
                >
                  <Text style={[styles.dialText, pitch === p && styles.dialTextSelected]}>{p}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </CardApple>

          {/* TRANSCRIPT DIAL SHEET */}
          <CardApple isDark={isDark} style={styles.card}>
            <View style={styles.transcriptHeader}>
              <Text style={styles.sectionLabel}>BẢN DỊCH VÀ NỘI DUNG</Text>
              <TouchableOpacity onPress={() => setShowTranscript(!showTranscript)}>
                <Text style={styles.toggleBtn}>{showTranscript ? 'ẨN BẢN DỊCH' : 'HIỂN THỊ'}</Text>
              </TouchableOpacity>
            </View>

            {showTranscript ? (
              <Text style={[styles.transcriptText, isDark ? styles.textDark : styles.textLight]}>
                {selectedPassage.text}
              </Text>
            ) : (
              <View style={styles.maskedBox}>
                <Text style={styles.maskedText}>Nội dung văn bản đang ẩn. Hãy nghe kĩ trước khi bấm xem.</Text>
              </View>
            )}
          </CardApple>
        </ScrollView>
      ) : (
        /* PASSAGES INDEX LIST */
        <FlatList
          data={filteredPassages}
          keyExtractor={(item) => item.id}
          renderItem={renderPassageItem}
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
    flex: 1,
  },
  difficultyBadge: {
    backgroundColor: '#FFE8E8',
    color: COLORS.duoRed,
    fontFamily: FONTS.bold,
    fontSize: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  descSnippet: {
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
  playerCard: {
    padding: 24,
    alignItems: 'center',
  },
  speakerVisual: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F2F2F7',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: COLORS.borderLight,
  },
  speakerEmoji: {
    fontSize: 48,
  },
  speakerEmojiPlaying: {
    opacity: 0.5,
  },
  controlsRow: {
    width: '100%',
  },
  controlBtn: {
    width: '100%',
  },
  card: {
    padding: 16,
  },
  sectionLabel: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: '#8E8E93',
    letterSpacing: 1,
    marginBottom: 14,
  },
  dialTitle: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    marginBottom: 8,
  },
  dialRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  dialPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.borderLight,
    backgroundColor: '#FFFFFF',
  },
  dialPillSelected: {
    backgroundColor: COLORS.duoBlue,
    borderColor: COLORS.duoBlue,
  },
  dialText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: '#686868',
  },
  dialTextSelected: {
    color: '#FFFFFF',
  },
  transcriptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  toggleBtn: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.duoBlue,
  },
  transcriptText: {
    fontFamily: FONTS.medium,
    fontSize: 15,
    lineHeight: 22,
  },
  maskedBox: {
    padding: 16,
    backgroundColor: '#F2F2F7',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  maskedText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: '#8E8E93',
    textAlign: 'center',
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
export default ListeningScreen;
