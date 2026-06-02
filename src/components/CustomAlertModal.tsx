import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, FONTS } from '../theme/theme';
import { CardApple } from './CardApple';

interface CustomAlertModalProps {
  visible: boolean;
  title: string;
  desc: string;
  type?: 'success' | 'confirm' | 'danger';
  confirmText?: string;
  cancelText?: string;
  showCancelButton?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const CustomAlertModal: React.FC<CustomAlertModalProps> = ({
  visible,
  title,
  desc,
  type = 'success',
  confirmText = 'ĐỒNG Ý',
  cancelText = 'HỦY BỎ',
  showCancelButton = false,
  onConfirm,
  onCancel,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.alertOverlay}>
        <CardApple style={styles.alertContainer} isDark={false}>
          <View style={styles.alertHeader}>
            <View style={[
              styles.alertIconRing,
              {
                backgroundColor: type === 'success' 
                  ? 'rgba(88, 204, 2, 0.12)' 
                  : type === 'danger' 
                    ? 'rgba(255, 75, 75, 0.12)' 
                    : 'rgba(28, 176, 246, 0.12)',
                borderColor: type === 'success' 
                  ? 'rgba(88, 204, 2, 0.25)' 
                  : type === 'danger' 
                    ? 'rgba(255, 75, 75, 0.25)' 
                    : 'rgba(28, 176, 246, 0.25)'
              }
            ]}>
              <Text style={styles.alertEmoji}>
                {type === 'success' ? '🌱' : type === 'danger' ? '⚠️' : '❓'}
              </Text>
            </View>
            <Text style={styles.alertTitleText}>{title}</Text>
          </View>
          
          <Text style={styles.alertDescText}>{desc}</Text>
          
          <View style={styles.alertActionsRow}>
            {showCancelButton && (
              <TouchableOpacity 
                activeOpacity={0.8}
                style={styles.alertCancelBtn}
                onPress={onCancel}
              >
                <Text style={styles.alertCancelBtnText}>{cancelText}</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity 
              activeOpacity={0.8}
              style={[
                styles.alertConfirmBtn,
                {
                  backgroundColor: type === 'danger' 
                    ? COLORS.duoRed 
                    : type === 'success' 
                      ? COLORS.duoGreen 
                      : COLORS.duoBlue
                }
              ]}
              onPress={onConfirm}
            >
              <Text style={styles.alertConfirmBtnText}>{confirmText}</Text>
            </TouchableOpacity>
          </View>
        </CardApple>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  alertOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  alertContainer: {
    width: '100%',
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    shadowColor: '#1CB0F6',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
  alertHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  alertIconRing: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    marginBottom: 12,
  },
  alertEmoji: {
    fontSize: 28,
  },
  alertTitleText: {
    fontFamily: FONTS.extraBold,
    fontSize: 19,
    color: COLORS.textLight,
    textAlign: 'center',
  },
  alertDescText: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: '#686868',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
    paddingHorizontal: 6,
  },
  alertActionsRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },
  alertConfirmBtn: {
    flex: 1.5,
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  alertConfirmBtnText: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  alertCancelBtn: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    backgroundColor: 'rgba(142, 142, 147, 0.08)',
    borderWidth: 1.5,
    borderColor: 'rgba(0,0,0,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  alertCancelBtnText: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: '#8E8E93',
    letterSpacing: 0.5,
  },
});

export default CustomAlertModal;
