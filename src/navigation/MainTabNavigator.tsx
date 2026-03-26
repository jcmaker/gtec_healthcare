import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HomeScreen } from '../screens/home/HomeScreen';
import { SurveyScreen } from '../screens/survey/SurveyScreen';
import { SurveyDetailScreen } from '../screens/survey/SurveyDetailScreen';
import { DiagnosticIntroScreen } from '../screens/diagnostic/DiagnosticIntroScreen';
import { DiagnosticQuizScreen } from '../screens/diagnostic/DiagnosticQuizScreen';
import { DiagnosticResultScreen } from '../screens/diagnostic/DiagnosticResultScreen';
import { ReportScreen } from '../screens/report/ReportScreen';
import { HospitalScreen } from '../screens/hospital/HospitalScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { WorkProfileScreen } from '../screens/WorkProfileScreen';
import { ChatListScreen } from '../screens/chat/ChatListScreen';
import { ChatScreen } from '../screens/chat/ChatScreen';
import { colors } from '../theme/colors';
import type { MainTabParamList, MainStackParamList, SurveyStackParamList } from '../types';

// Nested Survey Stack (SurveyList → SurveyDetail → Diagnostic flow)
const SurveyStack = createNativeStackNavigator<SurveyStackParamList>();

function SurveyStackNavigator() {
  return (
    <SurveyStack.Navigator screenOptions={{ headerShown: false }}>
      <SurveyStack.Screen name="SurveyList" component={SurveyScreen} />
      <SurveyStack.Screen name="SurveyDetail" component={SurveyDetailScreen} />
      <SurveyStack.Screen name="DiagnosticIntro" component={DiagnosticIntroScreen} />
      <SurveyStack.Screen name="DiagnosticQuiz" component={DiagnosticQuizScreen} />
      <SurveyStack.Screen name="DiagnosticResult" component={DiagnosticResultScreen} />
    </SurveyStack.Navigator>
  );
}

// Bottom Tabs
const Tab = createBottomTabNavigator<MainTabParamList>();

function TabNavigator() {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textLight,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom + 4,
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '500' },
        tabBarIcon: ({ focused, color, size }) => {
          const icons: Record<string, [string, string]> = {
            Home:       ['home',                'home-outline'],
            SurveyTab:  ['clipboard',           'clipboard-outline'],
            Report:     ['bar-chart',           'bar-chart-outline'],
            Hospital:   ['medkit',              'medkit-outline'],
            Profile:    ['person',              'person-outline'],
          };
          const [active, inactive] = icons[route.name] ?? ['ellipse', 'ellipse-outline'];
          return <Ionicons name={(focused ? active : inactive) as any} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home"      component={HomeScreen}           options={{ tabBarLabel: '홈' }} />
      <Tab.Screen name="SurveyTab" component={SurveyStackNavigator} options={{ tabBarLabel: '건강설문' }} />
      <Tab.Screen name="Report"    component={ReportScreen}         options={{ tabBarLabel: '건강리포트' }} />
      <Tab.Screen name="Hospital"  component={HospitalScreen}       options={{ tabBarLabel: '병원·검진' }} />
      <Tab.Screen name="Profile"   component={ProfileScreen}        options={{ tabBarLabel: '내 정보' }} />
    </Tab.Navigator>
  );
}

// Main Stack wraps tabs + full-screen modals (WorkProfileEdit, Chat)
const MainStack = createNativeStackNavigator<MainStackParamList>();

export function MainTabNavigator() {
  return (
    <MainStack.Navigator screenOptions={{ headerShown: false }}>
      <MainStack.Screen name="Tabs" component={TabNavigator} />
      <MainStack.Screen
        name="WorkProfileEdit"
        component={WorkProfileScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <MainStack.Screen
        name="ChatList"
        component={ChatListScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <MainStack.Screen
        name="Chat"
        component={ChatScreen}
        options={{ animation: 'slide_from_right' }}
      />
    </MainStack.Navigator>
  );
}
