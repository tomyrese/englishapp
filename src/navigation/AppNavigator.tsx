import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { COLORS, FONTS } from '../theme/theme';

// Import Screens
import HomeScreen from '../screens/HomeScreen';
import LearnScreen from '../screens/LearnScreen';
import VocabularyScreen from '../screens/VocabularyScreen';
import PracticeHubScreen from '../screens/PracticeHubScreen';
import GrammarScreen from '../screens/GrammarScreen';
import ReadingScreen from '../screens/ReadingScreen';
import ListeningScreen from '../screens/ListeningScreen';
import DictationScreen from '../screens/DictationScreen';
import EssayScreen from '../screens/EssayScreen';
import ConversationScreen from '../screens/ConversationScreen';
import TestHubScreen from '../screens/TestHubScreen';
import MockTestScreen from '../screens/MockTestScreen';
import MockTestReviewScreen from '../screens/MockTestReviewScreen';
import ProfileScreen from '../screens/ProfileScreen';
import StatsScreen from '../screens/StatsScreen';
import CalendarScreen from '../screens/CalendarScreen';
import SettingsScreen from '../screens/SettingsScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import { useAppContext } from '../hooks/useAppContext';

// Stack Navigation Definitions
export type RootStackParamList = {
  Onboarding: undefined;
  MainTabs: undefined;
  MockTest: { testId: string };
  MockTestReview: { testId: string; score: number; userAnswers: any };
  Grammar: undefined;
  Reading: undefined;
  Listening: undefined;
  Dictation: undefined;
  Essay: undefined;
  Conversation: undefined;
  Stats: undefined;
  Calendar: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();

// Custom synchronized vector-like outline icons
const HomeIcon = ({ color }: { color: string }) => (
  <View style={styles.iconContainer}>
    {/* Roof */}
    <View style={[styles.homeRoof, { borderColor: color }]} />
    {/* Base */}
    <View style={[styles.homeBase, { borderColor: color }]}>
      {/* Door */}
      <View style={[styles.homeDoor, { borderColor: color }]} />
    </View>
  </View>
);

const LearnIcon = ({ color }: { color: string }) => (
  <View style={styles.iconContainer}>
    <View style={[styles.bookOutline, { borderColor: color }]}>
      <View style={[styles.bookLine, { backgroundColor: color, width: '100%' }]} />
      <View style={[styles.bookLine, { backgroundColor: color, width: '65%' }]} />
      <View style={[styles.bookLine, { backgroundColor: color, width: '85%' }]} />
    </View>
  </View>
);

const PracticeIcon = ({ color }: { color: string }) => (
  <View style={styles.iconContainer}>
    <View style={[styles.diamondOutline, { borderColor: color }]}>
      <View style={[styles.diamondInner, { backgroundColor: color }]} />
    </View>
  </View>
);

const TestIcon = ({ color }: { color: string }) => (
  <View style={styles.iconContainer}>
    <View style={[styles.checkboxOutline, { borderColor: color }]}>
      <View style={[styles.checkboxCheck, { borderColor: color }]} />
    </View>
  </View>
);

const ProfileIcon = ({ color }: { color: string }) => (
  <View style={styles.iconContainer}>
    <View style={[styles.avatarHead, { borderColor: color }]} />
    <View style={[styles.avatarShoulders, { borderColor: color }]} />
  </View>
);

// Custom Tab Icon component simulating beautiful offline icons
const TabBarIcon = ({ label, focused }: { label: string; focused: boolean }) => {
  let activeColor = COLORS.duoBlue;
  let IconComponent = HomeIcon;
  
  if (label === 'Học') {
    activeColor = COLORS.duoGreen;
    IconComponent = LearnIcon;
  } else if (label === 'Luyện tập') {
    activeColor = COLORS.duoOrange;
    IconComponent = PracticeIcon;
  } else if (label === 'Thi thử') {
    activeColor = COLORS.duoRed;
    IconComponent = TestIcon;
  } else if (label === 'Cá nhân') {
    activeColor = '#AF52DE';
    IconComponent = ProfileIcon;
  }

  const iconColor = focused ? activeColor : '#8E8E93';

  return (
    <View style={styles.iconWrapper}>
      <IconComponent color={iconColor} />
    </View>
  );
};

const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused }) => <TabBarIcon label={route.name} focused={focused} />,
        tabBarLabel: ({ focused }) => {
          let activeColor = COLORS.duoBlue;
          if (route.name === 'Học') activeColor = COLORS.duoGreen;
          else if (route.name === 'Luyện tập') activeColor = COLORS.duoOrange;
          else if (route.name === 'Thi thử') activeColor = COLORS.duoRed;
          else if (route.name === 'Cá nhân') activeColor = '#AF52DE';
          
          return (
            <Text style={{
              fontFamily: FONTS.bold,
              fontSize: 10,
              color: focused ? activeColor : '#8E8E93',
              bottom: 2,
            }}>
              {route.name}
            </Text>
          );
        },
        tabBarActiveTintColor: COLORS.duoBlue,
        tabBarInactiveTintColor: '#8E8E93',
        tabBarStyle: {
          backgroundColor: 'rgba(255, 255, 255, 0.98)',
          borderTopWidth: 1.5,
          borderTopColor: 'rgba(0, 0, 0, 0.05)',
          height: 64,
          paddingBottom: 6,
          paddingTop: 6,
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.04,
          shadowRadius: 10,
          elevation: 8,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Trang chủ" component={HomeScreen} />
      <Tab.Screen name="Học" component={LearnScreen} />
      <Tab.Screen name="Luyện tập" component={PracticeHubScreen} />
      <Tab.Screen name="Thi thử" component={TestHubScreen} />
      <Tab.Screen name="Cá nhân" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

export const AppNavigator = () => {
  const { isOnboardingCompleted, loading } = useAppContext();

  if (loading) {
    return null;
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      {!isOnboardingCompleted ? (
        <>
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="MainTabs" component={MainTabNavigator} />
          <Stack.Screen name="MockTest" component={MockTestScreen} />
          <Stack.Screen name="MockTestReview" component={MockTestReviewScreen} />
          <Stack.Screen name="Grammar" component={GrammarScreen} />
          <Stack.Screen name="Reading" component={ReadingScreen} />
          <Stack.Screen name="Listening" component={ListeningScreen} />
          <Stack.Screen name="Dictation" component={DictationScreen} />
          <Stack.Screen name="Essay" component={EssayScreen} />
          <Stack.Screen name="Conversation" component={ConversationScreen} />
          <Stack.Screen name="Stats" component={StatsScreen} />
          <Stack.Screen name="Calendar" component={CalendarScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
        </>
      )}
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
    position: 'relative',
    marginBottom: 2,
  },
  iconContainer: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  // Home styles
  homeRoof: {
    width: 12,
    height: 12,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    transform: [{ rotate: '45deg' }],
    position: 'absolute',
    top: 2,
  },
  homeBase: {
    width: 14,
    height: 10,
    borderWidth: 2,
    borderTopWidth: 0,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
    alignItems: 'center',
    justifyContent: 'flex-end',
    position: 'absolute',
    bottom: 2,
  },
  homeDoor: {
    width: 4,
    height: 4,
    borderWidth: 1.5,
    borderBottomWidth: 0,
    borderTopLeftRadius: 1,
    borderTopRightRadius: 1,
  },
  // Learn styles
  bookOutline: {
    width: 15,
    height: 19,
    borderWidth: 2,
    borderRadius: 3,
    paddingHorizontal: 2,
    paddingVertical: 2.5,
    justifyContent: 'space-between',
  },
  bookLine: {
    height: 1.5,
    borderRadius: 0.75,
  },
  // Practice styles
  diamondOutline: {
    width: 15,
    height: 15,
    borderWidth: 2,
    borderRadius: 2.5,
    transform: [{ rotate: '45deg' }],
    justifyContent: 'center',
    alignItems: 'center',
  },
  diamondInner: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
  // Test styles
  checkboxOutline: {
    width: 17,
    height: 17,
    borderWidth: 2,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxCheck: {
    width: 8,
    height: 5,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    transform: [{ rotate: '-45deg' }, { translateY: -0.5 }],
  },
  // Profile styles
  avatarHead: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 2,
    marginBottom: 2,
  },
  avatarShoulders: {
    width: 16,
    height: 6,
    borderWidth: 2,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    borderBottomWidth: 0,
  },
});

export default AppNavigator;
