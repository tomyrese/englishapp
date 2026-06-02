import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { COLORS } from '../theme/theme';
import { VoiceService } from '../services/VoiceService';

interface AudioButtonProps {
  text: string;
  size?: number;
}

export const AudioButton: React.FC<AudioButtonProps> = ({ text, size = 48 }) => {
  const [isPlaying, setIsPlaying] = useState(false);

  const handleSpeak = async () => {
    if (isPlaying) return;
    setIsPlaying(true);

    const wordCount = text.split(' ').filter(Boolean).length;
    const durationMs = Math.max(1000, (wordCount / 2.2) * 1000 + 800);

    try {
      await VoiceService.speak(text);
    } catch (e) {
      console.warn('TTS playback issue:', e);
    }

    setTimeout(() => {
      setIsPlaying(false);
    }, durationMs);
  };

  return (
    <TouchableOpacity
      onPress={handleSpeak}
      activeOpacity={0.7}
      style={[
        styles.button,
        { width: size, height: size, borderRadius: size / 2 },
        isPlaying ? styles.playingBorder : styles.normalBorder,
      ]}
    >
      {isPlaying ? (
        <ActivityIndicator color={COLORS.duoBlue} size="small" />
      ) : (
        <View style={styles.speakerIcon}>
          <Text style={styles.speakerText}>🔊</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2.5,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  normalBorder: {
    borderColor: COLORS.duoBlue,
  },
  playingBorder: {
    borderColor: COLORS.duoGreen,
  },
  speakerIcon: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  speakerText: {
    fontSize: 18,
    textAlign: 'center',
  },
});
export default AudioButton;
