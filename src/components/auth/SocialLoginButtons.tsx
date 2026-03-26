import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useGoogleAuth } from '../../services/auth/google';
import { useKakaoAuth } from '../../services/auth/kakao';
import { useNaverAuth } from '../../services/auth/naver';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

export function SocialLoginButtons() {
  const { request: googleReq, promptAsync: googlePrompt } = useGoogleAuth();
  const { request: kakaoReq, promptAsync: kakaoPrompt } = useKakaoAuth();
  const { request: naverReq, promptAsync: naverPrompt } = useNaverAuth();

  return (
    <View style={styles.container}>
      {/* Divider */}
      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>또는</Text>
        <View style={styles.dividerLine} />
      </View>

      {/* Kakao */}
      <TouchableOpacity
        style={[styles.button, styles.kakao]}
        onPress={() => kakaoPrompt()}
        disabled={!kakaoReq}
      >
        <Text style={[styles.buttonText, styles.kakaoText]}>카카오 로그인</Text>
      </TouchableOpacity>

      {/* Naver */}
      <TouchableOpacity
        style={[styles.button, styles.naver]}
        onPress={() => naverPrompt()}
        disabled={!naverReq}
      >
        <Text style={[styles.buttonText, styles.naverText]}>네이버 로그인</Text>
      </TouchableOpacity>

      {/* Google */}
      <TouchableOpacity
        style={[styles.button, styles.google]}
        onPress={() => googlePrompt()}
        disabled={!googleReq}
      >
        <Text style={[styles.buttonText, styles.googleText]}>Google 로그인</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12, marginTop: 8 },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 4,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    ...typography.body,
    color: colors.textLight,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  buttonText: {
    ...typography.body,
    fontWeight: '600',
  },
  // Kakao
  kakao: { backgroundColor: '#FEE500' },
  kakaoText: { color: '#191919' },
  // Naver
  naver: { backgroundColor: '#03C75A' },
  naverText: { color: '#FFFFFF' },
  // Google
  google: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.border,
  },
  googleText: { color: colors.textPrimary },
});
