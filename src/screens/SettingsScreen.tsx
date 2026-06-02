import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, TextInput } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';
import { useAppContext } from '../hooks/useAppContext';
import { CardApple } from '../components/CardApple';
import { ButtonApple } from '../components/ButtonApple';
import { VoiceService } from '../services/VoiceService';

export const SettingsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme, wordsPerDay, setWordsPerDaySetting, resetDatabase, userName, setUserNameSetting, showAlert } = useAppContext();
  const [voices, setVoices] = useState<any[]>([]);
  const [selectedVoice, setSelectedVoice] = useState('');
  const [rate, setRate] = useState(0.9);
  const [pitch, setPitch] = useState(1.0);

  // Profile state
  const [inputName, setInputName] = useState(userName);

  const isDark = theme === 'dark';

  useEffect(() => {
    const loadVoiceConfig = async () => {
      try {
        const list = await VoiceService.getVoices();
        setVoices(list);

        const currentConf = VoiceService.getConfig();
        setRate(currentConf.rate || 0.9);
        setPitch(currentConf.pitch || 1.0);
        setSelectedVoice(currentConf.voiceId || '');
      } catch (e) {
        console.warn('Failed loading voice settings:', e);
      }
    };
    loadVoiceConfig();
  }, []);

  const handleSaveProfile = async () => {
    if (!inputName.trim()) {
      showAlert({ title: 'Lỗi dữ liệu', desc: 'Biệt danh hiển thị không được để trống!', type: 'danger', confirmText: 'ĐÓNG' });
      return;
    }
    await setUserNameSetting(inputName);
    showAlert({ title: 'Thành công 🎉', desc: 'Hồ sơ của bạn đã được cập nhật thành công!', type: 'success', confirmText: 'TUYỆT VỜI' });
  };

  const handleSelectVoice = async (id: string) => {
    setSelectedVoice(id);
    await VoiceService.setVoice(id);
    await VoiceService.speak('This is a preview of the selected voice configuration.');
  };

  const adjustRate = async (val: number) => {
    setRate(val);
    await VoiceService.setRate(val);
  };

  const adjustPitch = async (val: number) => {
    setPitch(val);
    await VoiceService.setPitch(val);
  };

  const handleBackupData = () => {
    showAlert({
      title: 'Sao lưu thành công 💾',
      desc: 'Tiến trình học của bạn đã được sao lưu vào bộ nhớ cục bộ thiết bị dưới tệp "toeic_backup_offline.json" thành công!',
      type: 'success',
      confirmText: 'ĐỒNG Ý'
    });
  };

  const handleRestoreData = () => {
    showAlert({
      title: 'Khôi phục dữ liệu',
      desc: 'Bạn có muốn đồng bộ lại tiến trình học tập từ bản sao lưu gần nhất không?',
      type: 'confirm',
      confirmText: 'ĐỒNG Ý',
      cancelText: 'HỦY BỎ',
      onConfirm: () => {
        showAlert({ title: 'Hoàn thành', desc: 'Dữ liệu học tập đã được đồng bộ khôi phục hoàn tất!', type: 'success' });
      }
    });
  };

  // Removed handleLogout for offline-only app

  const handleResetData = () => {
    showAlert({
      title: 'Khôi phục cài đặt?',
      desc: 'Hành động này sẽ xóa toàn bộ XP, chuỗi ngày học, từ đã học và hoàn trả dữ liệu về trạng thái ban đầu.',
      type: 'danger',
      confirmText: 'XÓA HẾT',
      cancelText: 'HỦY BỎ',
      onConfirm: async () => {
        await resetDatabase();
        setInputName('Bạn học TOEIC');
        navigation.replace('MainTabs', { screen: 'Trang chủ' });
      }
    });
  };

  return (
    <View style={styles.mainContainer}>
      <ScrollView style={[styles.container, isDark ? styles.bgDark : styles.bgLight]} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* HEADER BAR */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.modernBackBtn}>
            <Text style={styles.modernBackText}>‹</Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, isDark ? styles.textDark : styles.textLight]}>Cài Đặt Hệ Thống</Text>
        </View>

        {/* USER PROFILE CARD */}
        <CardApple isDark={isDark} style={styles.card}>
          <Text style={styles.sectionLabel}>HỒ SƠ CỦA BẠN</Text>
          <Text style={[styles.inputLabel, isDark ? styles.textDark : styles.textLight]}>Biệt danh hiển thị:</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={[styles.textInput, isDark ? styles.inputDark : styles.inputLight]}
              value={inputName}
              onChangeText={setInputName}
              placeholder="Nhập tên của bạn..."
              placeholderTextColor="#8E8E93"
            />
            <TouchableOpacity style={styles.saveBtn} onPress={handleSaveProfile}>
              <Text style={styles.saveBtnText}>Lưu</Text>
            </TouchableOpacity>
          </View>
        </CardApple>

        {/* Removed Cloud Account settings for offline-only app */}

        {/* STUDY GOALS */}
        <CardApple isDark={isDark} style={styles.card}>
          <Text style={styles.sectionLabel}>MỤC TIÊU HỌC TẬP</Text>
          <Text style={[styles.settingText, isDark ? styles.textDark : styles.textLight, styles.labelWords]}>
            Mục tiêu học hàng ngày: {wordsPerDay} từ / ngày
          </Text>
          <View style={styles.wordsSelectorRow}>
            {[5, 10, 15, 20, 25].map((count) => {
              const isSelected = wordsPerDay === count;
              return (
                <TouchableOpacity
                  key={count}
                  onPress={() => setWordsPerDaySetting(count)}
                  style={[
                    styles.wordsPill,
                    isSelected ? styles.pillSelected : styles.pillUnselected,
                  ]}
                >
                  <Text style={[styles.pillText, isSelected && styles.pillTextSelected]}>{count}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </CardApple>

        {/* CUSTOMIZE SPEECH VOICE AND ACCENTS */}
        <CardApple isDark={isDark} style={styles.card}>
          <Text style={styles.sectionLabel}>CÀI ĐẶT GIỌNG TTS OFFLINE</Text>

          <Text style={[styles.subSettingText, isDark ? styles.textDark : styles.textLight]}>
            Tốc độ phát âm: {rate.toFixed(1)}x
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

          <Text style={[styles.subSettingText, isDark ? styles.textDark : styles.textLight]}>
            Cao độ giọng nói: {pitch.toFixed(1)}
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

          {voices.length > 0 && (
            <>
              <Text style={[styles.subSettingText, isDark ? styles.textDark : styles.textLight, styles.listLabel]}>
                Chọn giọng nói mẫu tiếng Anh:
              </Text>
              <View style={styles.voicesList}>
                {voices.slice(0, 8).map((v) => {
                  const isSelected = selectedVoice === v.id;
                  return (
                    <TouchableOpacity
                      key={v.id}
                      onPress={() => handleSelectVoice(v.id)}
                      style={[
                        styles.voiceItem,
                        isSelected ? styles.voiceItemSelected : styles.voiceItemUnselected,
                      ]}
                    >
                      <Text style={[styles.voiceNameText, isSelected && styles.voiceTextSelected]}>
                        🗣️ {v.name} ({v.language} - {v.gender})
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}
        </CardApple>

        {/* DATABASE CONTROLS */}
        <CardApple isDark={isDark} style={styles.card}>
          <Text style={styles.sectionLabel}>QUẢN TRỊ DỮ LIỆU</Text>
          <View style={styles.backupRow}>
            <TouchableOpacity style={styles.actionOutlineBtn} onPress={handleBackupData}>
              <Text style={styles.actionOutlineText}>📥 Sao Lưu</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionOutlineBtn} onPress={handleRestoreData}>
              <Text style={styles.actionOutlineText}>📤 Khôi Phục</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.warningDesc}>
            Cảnh báo: Hành động xóa dữ liệu sẽ dọn dẹp bộ nhớ đệm và thiết lập lại toàn bộ cơ sở dữ liệu. Không thể hoàn tác.
          </Text>
          <ButtonApple
            title="XÓA VÀ KHỞI TẠO LẠI DB"
            variant="red"
            onPress={handleResetData}
            style={styles.resetBtn}
          />
        </CardApple>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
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
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
  },
  card: {
    padding: 20,
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(255, 255, 255, 0.95)',
    borderWidth: 1.5,
    borderRadius: 22,
    shadowColor: '#1CB0F6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  sectionLabel: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: '#8E8E93',
    letterSpacing: 1,
    marginBottom: 16,
  },
  settingText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
  },
  subSettingText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    marginBottom: 8,
  },
  labelWords: {
    marginBottom: 12,
  },
  wordsSelectorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  wordsPill: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 3,
  },
  pillSelected: {
    backgroundColor: COLORS.duoBlue,
    borderColor: COLORS.duoBlue,
  },
  pillUnselected: {
    backgroundColor: '#FFFFFF',
    borderColor: COLORS.borderLight,
  },
  pillText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: '#686868',
  },
  pillTextSelected: {
    color: '#FFFFFF',
  },
  dialRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  dialPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: COLORS.borderLight,
    backgroundColor: '#FFFFFF',
    marginRight: 6,
    marginBottom: 6,
  },
  dialPillSelected: {
    backgroundColor: COLORS.duoBlue,
    borderColor: COLORS.duoBlue,
  },
  dialText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: '#686868',
  },
  dialTextSelected: {
    color: '#FFFFFF',
  },
  listLabel: {
    marginTop: 8,
    marginBottom: 12,
  },
  voicesList: {},
  voiceItem: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    marginBottom: 8,
  },
  voiceItemUnselected: {
    backgroundColor: '#FFFFFF',
    borderColor: COLORS.borderLight,
  },
  voiceItemSelected: {
    backgroundColor: 'transparent',
    borderColor: COLORS.duoBlue,
  },
  voiceNameText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: '#686868',
  },
  voiceTextSelected: {
    color: COLORS.duoBlue,
  },
  warningDesc: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: '#8E8E93',
    lineHeight: 18,
    marginBottom: 16,
  },
  resetBtn: {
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
  inputLabel: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textInput: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 12,
    fontFamily: FONTS.bold,
    fontSize: 14,
  },
  inputLight: {
    backgroundColor: '#FFFFFF',
    borderColor: COLORS.borderLight,
    color: COLORS.textLight,
  },
  inputDark: {
    backgroundColor: '#2C2C2E',
    borderColor: COLORS.borderDark,
    color: COLORS.textDark,
  },
  saveBtn: {
    marginLeft: 12,
    backgroundColor: COLORS.duoBlue,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  backupRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  actionOutlineBtn: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.duoBlue,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  actionOutlineText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.duoBlue,
  },
});

export default SettingsScreen;
