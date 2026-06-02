import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { db } from '../database/db';
import { CustomAlertModal } from '../components/CustomAlertModal';

export interface AlertOptions {
  title: string;
  desc: string;
  type?: 'success' | 'confirm' | 'danger';
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
}

interface AppContextType {
  xp: number;
  level: number;
  streak: number;
  completedDates: string[];
  theme: 'light' | 'dark';
  wordsPerDay: number;
  loading: boolean;
  isOnboardingCompleted: boolean;
  toeicTarget: string;
  userName: string;
  addXp: (amount: number) => Promise<void>;
  incrementWordsLearned: (count: number) => Promise<void>;
  toggleTheme: () => Promise<void>;
  setWordsPerDaySetting: (count: number) => Promise<void>;
  checkAndUpdateStreak: () => Promise<void>;
  resetDatabase: () => Promise<void>;
  completeOnboarding: (wordsCount: number, target: string) => Promise<void>;
  setUserNameSetting: (name: string) => Promise<void>;
  showAlert: (options: AlertOptions) => void;
  hideAlert: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);
  const [streak, setStreak] = useState(0);
  const [completedDates, setCompletedDates] = useState<string[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [wordsPerDay, setWordsPerDay] = useState(10);
  const [loading, setLoading] = useState(true);
  const [isOnboardingCompleted, setIsOnboardingCompleted] = useState(false);
  const [toeicTarget, setToeicTarget] = useState('B1 (450-550)');
  const [userName, setUserName] = useState('Bạn học TOEIC');

  // Custom alert global states
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertDesc, setAlertDesc] = useState('');
  const [alertType, setAlertType] = useState<'success' | 'confirm' | 'danger'>('success');
  const [alertConfirmText, setAlertConfirmText] = useState('ĐỒNG Ý');
  const [alertCancelText, setAlertCancelText] = useState('HỦY BỎ');
  const [showCancelButton, setShowCancelButton] = useState(false);
  const [alertConfirmCallback, setAlertConfirmCallback] = useState<() => void>(() => {});
  const [alertCancelCallback, setAlertCancelCallback] = useState<() => void>(() => {});

  useEffect(() => {
    const initializeApp = async () => {
      try {
        setLoading(true);
        
        // Initialize SQLite/AsyncStorage tables and seeder
        await db.initDb();

        // Load metrics from AsyncStorage
        const savedXp = await AsyncStorage.getItem('vdb_xp');
        const savedStreak = await AsyncStorage.getItem('vdb_streak');
        const savedDates = await AsyncStorage.getItem('vdb_completed_dates');
        const savedWordsPerDay = await AsyncStorage.getItem('vdb_words_per_day');
        const savedOnboarding = await AsyncStorage.getItem('vdb_onboarding_completed');
        const savedTarget = await AsyncStorage.getItem('vdb_toeic_target');
        const savedUserName = await AsyncStorage.getItem('vdb_user_name');

        if (savedXp) {
          const xpVal = parseInt(savedXp, 10);
          setXp(xpVal);
          setLevel(Math.floor(xpVal / 100) + 1);
        }

        if (savedStreak) setStreak(parseInt(savedStreak, 10));
        if (savedDates) setCompletedDates(JSON.parse(savedDates));
        
        setTheme('light');

        if (savedWordsPerDay) setWordsPerDay(parseInt(savedWordsPerDay, 10));
        if (savedOnboarding === 'true') setIsOnboardingCompleted(true);
        if (savedTarget) setToeicTarget(savedTarget);
        if (savedUserName) setUserName(savedUserName);

        // Sync and update study streak
        await checkAndUpdateStreak();
      } catch (e) {
        console.warn('Initialization issue:', e);
      } finally {
        setLoading(false);
      }
    };

    initializeApp();
  }, []);

  const addXp = async (amount: number) => {
    const newXp = xp + amount;
    const newLevel = Math.floor(newXp / 100) + 1;
    
    setXp(newXp);
    setLevel(newLevel);
    
    await AsyncStorage.setItem('vdb_xp', String(newXp));
    await db.logSession(amount, 0, 0);

    // Achievement: First XP / Test Champion thresholds
    if (newXp >= 100) {
      await db.unlockAchievement('firstWord');
    }
    if (newXp >= 500) {
      await db.unlockAchievement('vocabMaster');
    }
  };

  const incrementWordsLearned = async (count: number) => {
    // Log words completion in the sessions database
    await db.logSession(0, count, 0);
    // Mark today as completed study date
    const todayStr = new Date().toISOString().split('T')[0];
    if (!completedDates.includes(todayStr)) {
      const updatedDates = [...completedDates, todayStr];
      setCompletedDates(updatedDates);
      await AsyncStorage.setItem('vdb_completed_dates', JSON.stringify(updatedDates));
      await checkAndUpdateStreak();
      await db.unlockAchievement('perfectDay');
    }
  };

  const toggleTheme = async () => {
    // No-op: Dark mode has been completely removed.
  };

  const setWordsPerDaySetting = async (count: number) => {
    setWordsPerDay(count);
    await AsyncStorage.setItem('vdb_words_per_day', String(count));
  };

  const checkAndUpdateStreak = async () => {
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      const savedDates = await AsyncStorage.getItem('vdb_completed_dates');
      const datesList: string[] = savedDates ? JSON.parse(savedDates) : [];

      let currentStreak = streak;

      if (datesList.includes(todayStr)) {
        // Studied today. Ensure streak is active.
        if (currentStreak === 0) {
          currentStreak = 1;
        }
      } else if (datesList.includes(yesterdayStr)) {
        // Studied yesterday, but not today yet. Keep streak.
      } else {
        // Streak broken
        currentStreak = 0;
      }

      // Check dates to calculate true streak
      let streakCounter = 0;
      let checkDate = new Date();
      
      while (true) {
        const checkStr = checkDate.toISOString().split('T')[0];
        if (datesList.includes(checkStr)) {
          streakCounter++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          // If checking today and they haven't finished yet, check yesterday to continue count
          const isToday = checkStr === new Date().toISOString().split('T')[0];
          if (isToday) {
            checkDate.setDate(checkDate.getDate() - 1);
            continue;
          }
          break;
        }
      }

      setStreak(streakCounter);
      await AsyncStorage.setItem('vdb_streak', String(streakCounter));

      if (streakCounter >= 7) {
        await db.unlockAchievement('streak7');
      }
    } catch (e) {
      console.warn('Failed updating streak logs:', e);
    }
  };

  const completeOnboarding = async (wordsCount: number, target: string) => {
    setIsOnboardingCompleted(true);
    setToeicTarget(target);
    setWordsPerDay(wordsCount);
    await AsyncStorage.setItem('vdb_onboarding_completed', 'true');
    await AsyncStorage.setItem('vdb_toeic_target', target);
    await AsyncStorage.setItem('vdb_words_per_day', String(wordsCount));
  };

  const setUserNameSetting = async (name: string) => {
    setUserName(name);
    await AsyncStorage.setItem('vdb_user_name', name);
  };

  const resetDatabase = async () => {
    setLoading(true);
    await db.clearDb();
    await AsyncStorage.removeItem('vdb_xp');
    await AsyncStorage.removeItem('vdb_streak');
    await AsyncStorage.removeItem('vdb_completed_dates');
    await AsyncStorage.removeItem('vdb_words_per_day');
    await AsyncStorage.removeItem('vdb_onboarding_completed');
    await AsyncStorage.removeItem('vdb_toeic_target');
    await AsyncStorage.removeItem('vdb_user_name');
    
    setXp(0);
    setLevel(1);
    setStreak(0);
    setCompletedDates([]);
    setIsOnboardingCompleted(false);
    setToeicTarget('B1 (450-550)');
    setUserName('Bạn học TOEIC');
    
    await db.initDb();
    setLoading(false);
  };

  const showAlert = (options: AlertOptions) => {
    setAlertTitle(options.title);
    setAlertDesc(options.desc);
    setAlertType(options.type || 'success');
    setAlertConfirmText(options.confirmText || 'ĐỒNG Ý');
    setAlertCancelText(options.cancelText || 'HỦY BỎ');
    setShowCancelButton(!!options.cancelText || options.type === 'confirm' || options.type === 'danger');
    setAlertConfirmCallback(() => () => {
      setAlertVisible(false);
      if (options.onConfirm) options.onConfirm();
    });
    setAlertCancelCallback(() => () => {
      setAlertVisible(false);
      if (options.onCancel) options.onCancel();
    });
    setAlertVisible(true);
  };

  const hideAlert = () => {
    setAlertVisible(false);
  };

  return (
    <AppContext.Provider
      value={{
        xp,
        level,
        streak,
        completedDates,
        theme,
        wordsPerDay,
        loading,
        isOnboardingCompleted,
        toeicTarget,
        userName,
        addXp,
        incrementWordsLearned,
        toggleTheme,
        setWordsPerDaySetting,
        checkAndUpdateStreak,
        resetDatabase,
        completeOnboarding,
        setUserNameSetting,
        showAlert,
        hideAlert,
      }}
    >
      {children}
      <CustomAlertModal
        visible={alertVisible}
        title={alertTitle}
        desc={alertDesc}
        type={alertType}
        confirmText={alertConfirmText}
        cancelText={alertCancelText}
        showCancelButton={showCancelButton}
        onConfirm={alertConfirmCallback}
        onCancel={alertCancelCallback}
      />
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
export default useAppContext;
