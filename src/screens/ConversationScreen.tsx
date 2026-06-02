import React, { useState, useEffect } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';
import { getConversationSamples, ConversationSample } from '../data/seeder';
import { CardApple } from '../components/CardApple';
import { ButtonApple } from '../components/ButtonApple';
import { AudioButton } from '../components/AudioButton';
import { VoiceService } from '../services/VoiceService';
import { useAppContext } from '../hooks/useAppContext';
import { InputApple } from '../components/InputApple';

export const ConversationScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useAppContext();
  const [conversations, setConversations] = useState<ConversationSample[]>([]);
  const [selectedConv, setSelectedConv] = useState<ConversationSample | null>(null);

  // Filtering states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState(0);

  // Active dialogue line states
  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);
  const [autoPlay, setAutoPlay] = useState(false);
  const [showTranslations, setShowTranslations] = useState(true);
  const [voices, setVoices] = useState<any[]>([]);

  const isDark = theme === 'dark';

  useEffect(() => {
    setConversations(getConversationSamples());

    const loadVoices = async () => {
      try {
        const list = await VoiceService.getVoices();
        setVoices(list);
      } catch (err) {
        console.log('Error loading voices in ConversationScreen:', err);
      }
    };
    loadVoices();

    const unsubscribe = navigation.addListener('blur', () => {
      setAutoPlay(false);
      setActiveLineIdx(null);
      VoiceService.stop();
    });

    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    let playTimer: any;
    if (autoPlay && selectedConv && activeLineIdx !== null) {
      const line = selectedConv.lines[activeLineIdx];
      
      // Trigger voice read with character-specific voice ID
      const speakerVoiceId = VoiceService.getSpeakerVoice(line.speaker, voices);
      VoiceService.speak(line.text, speakerVoiceId);

      if (activeLineIdx + 1 < selectedConv.lines.length) {
        playTimer = setTimeout(() => {
          setActiveLineIdx(prev => (prev as number) + 1);
        }, 4500); // Wait for speaking simulation
      } else {
        playTimer = setTimeout(() => {
          setAutoPlay(false);
          setActiveLineIdx(null);
        }, 4000);
      }
    }

    return () => clearTimeout(playTimer);
  }, [autoPlay, activeLineIdx, selectedConv, voices]);

  const handleSelectConv = (item: ConversationSample) => {
    setSelectedConv(item);
    setActiveLineIdx(null);
    setAutoPlay(false);
    VoiceService.stop();
  };

  const handleStartAutoPlay = () => {
    if (!selectedConv) return;
    setActiveLineIdx(0);
    setAutoPlay(true);
  };

  const handleStopAutoPlay = () => {
    setAutoPlay(false);
    setActiveLineIdx(null);
    VoiceService.stop();
  };

  const handlePlayLine = (idx: number, text: string, speaker: string) => {
    setAutoPlay(false);
    setActiveLineIdx(idx);
    const speakerVoiceId = VoiceService.getSpeakerVoice(speaker, voices);
    VoiceService.speak(text, speakerVoiceId);
  };

  const renderConvItem = ({ item }: { item: ConversationSample }) => (
    <TouchableOpacity onPress={() => handleSelectConv(item)} activeOpacity={0.7} style={styles.listItem}>
      <CardApple isDark={isDark} style={styles.convCard}>
        <View style={styles.convHeader}>
          <Text style={[styles.convTitle, isDark ? styles.textDark : styles.textLight]}>
            Chủ đề: {item.topic}
          </Text>
          <Text style={styles.levelBadge}>Độ khó: {item.difficulty}</Text>
        </View>
        <Text style={styles.linesCount}>💬 Gồm {item.lines.length} câu thoại đàm thoại</Text>
      </CardApple>
    </TouchableOpacity>
  );

  const filteredConversations = conversations.filter(item => {
    const matchesSearch = item.topic.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDiff = selectedDifficulty === 0 || item.difficulty === selectedDifficulty;
    return matchesSearch && matchesDiff;
  });

  return (
    <View style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}>
      {/* HEADER SECTION */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => selectedConv ? setSelectedConv(null) : navigation.goBack()} style={styles.modernBackBtn}>
          <Text style={styles.modernBackText}>‹</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, isDark ? styles.textDark : styles.textLight]} numberOfLines={1}>
          {selectedConv ? `Hội thoại: ${selectedConv.topic}` : 'Hội Thoại Shadowing'}
        </Text>
      </View>

      {!selectedConv ? (
        <>
          {/* SEARCH INPUT */}
          <View style={styles.searchContainer}>
            <InputApple
              placeholder="Tìm kiếm hội thoại..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              isDark={isDark}
            />
          </View>

          {/* DIFFICULTY FILTER */}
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

      {selectedConv ? (
        /* CONVERSATION INTERACTIVE CHAT SCREEN */
        <View style={styles.chatArena}>
          <ScrollView style={styles.chatScroll} contentContainerStyle={styles.chatContent} showsVerticalScrollIndicator={false}>
            {selectedConv.lines.map((line, idx) => {
              const isActive = activeLineIdx === idx;
              const isSpeakerA = line.speaker === 'A';

              return (
                <View
                  key={idx}
                  style={[
                    styles.messageRow,
                    isSpeakerA ? styles.rowLeft : styles.rowRight,
                  ]}
                >
                  {/* Speaker Label */}
                  <Text style={styles.speakerLabel}>Nhân vật {line.speaker}</Text>
                  
                  {/* Bubble card */}
                  <TouchableOpacity
                    onPress={() => handlePlayLine(idx, line.text, line.speaker)}
                    activeOpacity={0.8}
                    style={[
                      styles.chatBubble,
                      isSpeakerA ? styles.bubbleA : styles.bubbleB,
                      isActive && styles.bubbleActive,
                    ]}
                  >
                    <Text style={[styles.bubbleText, isSpeakerA ? styles.textLight : styles.textWhite]}>
                      {line.text}
                    </Text>
                    {showTranslations && line.translation && (
                      <Text style={[styles.bubbleTranslationText, isSpeakerA ? styles.transLight : styles.transWhite]}>
                        {line.translation}
                      </Text>
                    )}
                    <View style={styles.playHintRow}>
                      <Text style={styles.playHintText}>🔊 Nhấn để nghe shadowing</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              );
            })}
          </ScrollView>

          {/* BOTTOM AUTOPLAY AUDIO CONTROLS */}
          <CardApple isDark={isDark} style={styles.bottomControls}>
            <View style={styles.controlsRow}>
              {autoPlay ? (
                <ButtonApple
                  title="DỪNG CHẠY TỰ ĐỘNG"
                  variant="red"
                  onPress={handleStopAutoPlay}
                  style={styles.actionBtn}
                />
              ) : (
                <ButtonApple
                  title="CHẠY TỰ ĐỘNG (AUTOPLAY)"
                  variant="green"
                  onPress={handleStartAutoPlay}
                  style={styles.actionBtn}
                />
              )}
            </View>
            <TouchableOpacity onPress={() => setShowTranslations(!showTranslations)} style={styles.toggleRow}>
              <Text style={styles.toggleText}>{showTranslations ? '👁️ ẨN TIẾNG VIỆT' : '👁️ HIỆN TIẾNG VIỆT'}</Text>
            </TouchableOpacity>
          </CardApple>
        </View>
      ) : (
        /* CONVERSATION LISTS */
        <FlatList
          data={filteredConversations}
          keyExtractor={(item) => item.id}
          renderItem={renderConvItem}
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
  convCard: {
    padding: 16,
  },
  convHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  convTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15,
  },
  levelBadge: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.duoOrange,
  },
  linesCount: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 4,
  },
  chatArena: {
    flex: 1,
  },
  chatScroll: {
    flex: 1,
  },
  chatContent: {
    padding: 16,
    paddingBottom: 24,
    gap: 16,
  },
  messageRow: {
    maxWidth: '85%',
    marginBottom: 6,
  },
  rowLeft: {
    alignSelf: 'flex-start',
  },
  rowRight: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  speakerLabel: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    color: '#8E8E93',
    letterSpacing: 0.5,
    marginBottom: 4,
    paddingHorizontal: 4,
  },
  chatBubble: {
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1.5,
    shadowColor: COLORS.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1.5,
  },
  bubbleA: {
    backgroundColor: '#FFFFFF',
    borderColor: COLORS.borderLight,
    borderTopLeftRadius: 4,
  },
  bubbleB: {
    backgroundColor: COLORS.duoBlue,
    borderColor: '#1890CA',
    borderTopRightRadius: 4,
  },
  bubbleActive: {
    borderColor: COLORS.duoGreen,
    borderWidth: 2.5,
  },
  bubbleText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    lineHeight: 20,
  },
  textLight: {
    color: COLORS.textLight,
  },
  textWhite: {
    color: '#FFFFFF',
  },
  bubbleTranslationText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
    borderTopWidth: 1.5,
    paddingTop: 6,
  },
  transLight: {
    color: '#686868',
    borderTopColor: '#F2F2F7',
  },
  transWhite: {
    color: 'rgba(255, 255, 255, 0.8)',
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
  },
  playHintRow: {
    marginTop: 4,
    alignItems: 'flex-end',
  },
  playHintText: {
    fontSize: 9,
    fontFamily: FONTS.bold,
    color: '#AEAEB2',
  },
  bottomControls: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    alignItems: 'center',
    gap: 10,
  },
  controlsRow: {
    width: '100%',
  },
  actionBtn: {
    width: '100%',
  },
  toggleRow: {
    paddingVertical: 6,
  },
  toggleText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.duoBlue,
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
export default ConversationScreen;
