import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Header } from '../../components/common/Header';
import { Button } from '../../components/common/Button';
import { supabase } from '../../lib/supabase';
import { useUser } from '../../context/UserContext';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import type { AuthStackScreenProps } from '../../types';
import { CommonActions } from '@react-navigation/native';

interface FormState {
  name: string;
  phone: string;
  email: string;
  password: string;
  passwordConfirm: string;
  company: string;
  jobType: string;
  department: string;
}

export function RegisterScreen({ navigation }: AuthStackScreenProps<'Register'>) {
  const { loginAsMember } = useUser();
  const [form, setForm] = useState<FormState>({
    name: '',
    phone: '',
    email: '',
    password: '',
    passwordConfirm: '',
    company: '',
    jobType: '',
    department: '',
  });
  const [loading, setLoading] = useState(false);

  const set = (key: keyof FormState) => (value: string) =>
    setForm(prev => ({ ...prev, [key]: value }));

  const handleRegister = async () => {
    if (!form.name || !form.phone || !form.email || !form.password) {
      Alert.alert('입력 오류', '필수 항목을 모두 입력해 주세요.');
      return;
    }
    if (form.password !== form.passwordConfirm) {
      Alert.alert('비밀번호 불일치', '비밀번호가 일치하지 않습니다.');
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          data: {
            name: form.name,
            phone: form.phone,
            company: form.company,
            jobType: form.jobType,
            department: form.department,
            auth_provider: 'email',
          },
        },
      });
      if (error) throw error;
      // Auto-login after signup
      await loginAsMember(form.email, form.password);
      // Navigate to WorkProfile (in RootStack, above AuthNavigator)
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'WorkProfile' }],
        }),
      );
    } catch {
      Alert.alert('회원가입 실패', '잠시 후 다시 시도해 주세요.');
    } finally {
      setLoading(false);
    }
  };

  const fields: { label: string; key: keyof FormState; placeholder: string; secure?: boolean; keyboard?: 'email-address' | 'phone-pad' }[] = [
    { label: '이름 *', key: 'name', placeholder: '이름을 입력하세요' },
    { label: '전화번호 *', key: 'phone', placeholder: '010-0000-0000', keyboard: 'phone-pad' },
    { label: '이메일 *', key: 'email', placeholder: '이메일 주소', keyboard: 'email-address' },
    { label: '비밀번호 *', key: 'password', placeholder: '8자 이상 입력', secure: true },
    { label: '비밀번호 확인 *', key: 'passwordConfirm', placeholder: '비밀번호를 다시 입력', secure: true },
    { label: '회사명', key: 'company', placeholder: '회사명 (선택)' },
    { label: '직종', key: 'jobType', placeholder: '예: 제조·생산직 (선택)' },
    { label: '부서', key: 'department', placeholder: '부서명 (선택)' },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar style="dark" />
      <Header title="회원가입" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.form}>
            {fields.map(f => (
              <View key={f.key} style={styles.field}>
                <Text style={styles.label}>{f.label}</Text>
                <TextInput
                  style={styles.input}
                  placeholder={f.placeholder}
                  placeholderTextColor={colors.textLight}
                  value={form[f.key]}
                  onChangeText={set(f.key)}
                  secureTextEntry={f.secure}
                  keyboardType={f.keyboard}
                  autoCapitalize="none"
                />
              </View>
            ))}

            <Button
              label="회원가입"
              onPress={handleRegister}
              size="large"
              loading={loading}
              style={styles.registerButton}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { paddingHorizontal: 24, paddingVertical: 24, paddingBottom: 48 },
  form: { gap: 14 },
  field: { gap: 6 },
  label: { ...typography.smallMedium, color: colors.textPrimary },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    ...typography.body,
    color: colors.textPrimary,
  },
  registerButton: { marginTop: 8 },
});
