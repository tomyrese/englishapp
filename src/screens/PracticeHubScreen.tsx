import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';
import { CardApple } from '../components/CardApple';
import { useAppContext } from '../hooks/useAppContext';

// Custom synchronized vector-like outline icons for practice modes
const GrammarIcon = ({ color }: { color: string }) => (
  <View style={styles.iconContainer}>
    <View style={[styles.grammarSheet, { borderColor: color }]}>
      <View style={[styles.grammarLine, { backgroundColor: color, width: '100%' }]} />
      <View style={[styles.grammarLine, { backgroundColor: color, width: '80%' }]} />
      <View style={[styles.grammarLine, { backgroundColor: color, width: '50%' }]} />
    </View>
    <View style={[styles.grammarPencil, { borderColor: color, backgroundColor: '#FFFFFF' }]} />
  </View>
);

const ReadingIcon = ({ color }: { color: string }) => (
  <View style={styles.iconContainer}>
    <View style={styles.readingBook}>
      <View style={[styles.readingPageLeft, { borderColor: color }]} />
      <View style={[styles.readingPageRight, { borderColor: color }]} />
    </View>
  </View>
);

const ListeningIcon = ({ color }: { color: string }) => (
  <View style={styles.iconContainer}>
    <View style={[styles.listeningBand, { borderColor: color }]} />
    <View style={[styles.listeningCupLeft, { borderColor: color }]} />
    <View style={[styles.listeningCupRight, { borderColor: color }]} />
  </View>
);

const DictationIcon = ({ color }: { color: string }) => (
  <View style={styles.iconContainer}>
    <View style={[styles.dictationBaseLine, { backgroundColor: color }]} />
    <View style={[styles.dictationPencil, { borderColor: color }]} />
  </View>
);

const EssayIcon = ({ color }: { color: string }) => (
  <View style={styles.iconContainer}>
    <View style={[styles.essayEnvelope, { borderColor: color }]}>
      <View style={[styles.essayFlap, { borderColor: color }]} />
    </View>
  </View>
);

const ConversationIcon = ({ color }: { color: string }) => (
  <View style={styles.iconContainer}>
    <View style={[styles.chatBubble, { borderColor: color }]}>
      <View style={[styles.chatTail, { borderColor: color }]} />
    </View>
  </View>
);

const PracticeModeIcon = ({ type, color }: { type: string; color: string }) => {
  switch (type) {
    case 'grammar': return <GrammarIcon color={color} />;
    case 'reading': return <ReadingIcon color={color} />;
    case 'listening': return <ListeningIcon color={color} />;
    case 'dictation': return <DictationIcon color={color} />;
    case 'essay': return <EssayIcon color={color} />;
    case 'conversation': return <ConversationIcon color={color} />;
    default: return <GrammarIcon color={color} />;
  }
};

export const PracticeHubScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useAppContext();
  const isDark = theme === 'dark';

  const practiceModes = [
    { id: 'Grammar', title: 'Ngữ Pháp', desc: '15+ Bài học ngữ pháp trọng điểm TOEIC', iconType: 'grammar', color: COLORS.duoGreen },
    { id: 'Reading', title: 'Luyện Đọc', desc: '300+ Bài đọc thương mại & Đọc hiểu', iconType: 'reading', color: COLORS.duoBlue },
    { id: 'Listening', title: 'Luyện Nghe', desc: 'Bài nghe chất lượng cao kèm Transcript', iconType: 'listening', color: COLORS.duoOrange },
    { id: 'Dictation', title: 'Chính Tả', desc: 'Nghe viết lại 1000+ câu tiếng Anh', iconType: 'dictation', color: COLORS.duoRed },
    { id: 'Essay', title: 'Văn Mẫu', desc: '300+ Bài viết Email, Tự giới thiệu...', iconType: 'essay', color: '#8A2BE2' },
    { id: 'Conversation', title: 'Hội Thoại', desc: 'Hội thoại mẫu & Luyện nói shadowing', iconType: 'conversation', color: '#FF1493' },
  ];

  return (
    <ScrollView 
      style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={[styles.title, isDark ? styles.textDark : styles.textLight]}>Trung Tâm Luyện Tập</Text>
        <Text style={styles.subtitle}>Chọn một phương thức luyện tập offline để củng cố kỹ năng của bạn.</Text>
      </View>

      <View style={styles.grid}>
        {practiceModes.map((mode) => (
          <TouchableOpacity
            key={mode.id}
            activeOpacity={0.8}
            onPress={() => navigation.navigate(mode.id)}
            style={styles.gridItem}
          >
            <CardApple style={[styles.card, { borderLeftColor: mode.color }]}>
              <View style={styles.cardHeader}>
                <View style={[styles.emojiCircle, { backgroundColor: mode.color + '15' }]}>
                  <PracticeModeIcon type={mode.iconType} color={mode.color} />
                </View>
                <View style={[styles.arrowCircle, { backgroundColor: mode.color + '12' }]}>
                  <Text style={[styles.arrowChevron, { color: mode.color }]}>›</Text>
                </View>
              </View>
              <Text style={[styles.cardTitle, isDark ? styles.textDark : styles.textLight]}>{mode.title}</Text>
              <Text style={styles.cardDesc}>{mode.desc}</Text>
            </CardApple>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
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
  scrollContent: {
    padding: 16,
    paddingTop: 24,
    paddingBottom: 100,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontFamily: FONTS.extraBold,
    fontSize: 22,
  },
  subtitle: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 6,
    lineHeight: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '48%',
    marginBottom: 12,
  },
  card: {
    height: 156,
    borderLeftWidth: 6,
    borderTopWidth: 1.5,
    borderBottomWidth: 1.5,
    borderRightWidth: 1.5,
    borderColor: 'rgba(0, 0, 0, 0.05)',
    padding: 14,
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    shadowColor: '#1CB0F6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  emojiCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowChevron: {
    fontSize: 20,
    fontFamily: FONTS.extraBold,
    marginTop: -3,
  },
  cardTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    marginTop: 8,
  },
  cardDesc: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: '#8E8E93',
    lineHeight: 15,
    marginTop: 4,
  },
  textLight: {
    color: COLORS.textLight,
  },
  textDark: {
    color: COLORS.textDark,
  },
  // Custom Icon Styles
  iconContainer: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  // Grammar styles
  grammarSheet: {
    width: 14,
    height: 18,
    borderWidth: 2,
    borderRadius: 3,
    paddingHorizontal: 2,
    paddingVertical: 2.5,
    justifyContent: 'space-between',
  },
  grammarLine: {
    height: 1.5,
    borderRadius: 0.75,
  },
  grammarPencil: {
    width: 4,
    height: 9,
    borderWidth: 1.5,
    transform: [{ rotate: '45deg' }],
    position: 'absolute',
    right: 0,
    bottom: 2,
    borderRadius: 1,
  },
  // Reading styles
  readingBook: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  readingPageLeft: {
    width: 9,
    height: 15,
    borderWidth: 2,
    borderRightWidth: 0,
    borderTopLeftRadius: 3,
    borderBottomLeftRadius: 3,
  },
  readingPageRight: {
    width: 9,
    height: 15,
    borderWidth: 2,
    borderLeftWidth: 0,
    borderTopRightRadius: 3,
    borderBottomRightRadius: 3,
  },
  // Listening styles
  listeningBand: {
    width: 18,
    height: 12,
    borderWidth: 2,
    borderBottomWidth: 0,
    borderTopLeftRadius: 9,
    borderTopRightRadius: 9,
    position: 'absolute',
    top: 3,
  },
  listeningCupLeft: {
    width: 4,
    height: 8,
    borderWidth: 2,
    borderRadius: 2,
    position: 'absolute',
    left: 1,
    bottom: 3,
    backgroundColor: '#FFFFFF',
  },
  listeningCupRight: {
    width: 4,
    height: 8,
    borderWidth: 2,
    borderRadius: 2,
    position: 'absolute',
    right: 1,
    bottom: 3,
    backgroundColor: '#FFFFFF',
  },
  // Dictation styles
  dictationBaseLine: {
    width: 18,
    height: 2,
    borderRadius: 1,
    position: 'absolute',
    bottom: 3,
  },
  dictationPencil: {
    width: 4,
    height: 12,
    borderWidth: 2,
    borderRadius: 1,
    transform: [{ rotate: '30deg' }],
    position: 'absolute',
    top: 3,
  },
  // Essay styles
  essayEnvelope: {
    width: 18,
    height: 13,
    borderWidth: 2,
    borderRadius: 3,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  essayFlap: {
    width: 11,
    height: 11,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    transform: [{ rotate: '45deg' }],
    position: 'absolute',
    top: -7,
  },
  // Conversation styles
  chatBubble: {
    width: 18,
    height: 14,
    borderWidth: 2,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  chatTail: {
    width: 5,
    height: 5,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    transform: [{ rotate: '45deg' }],
    position: 'absolute',
    bottom: -3,
    left: 4,
    backgroundColor: '#FFFFFF',
  },
});

export default PracticeHubScreen;
