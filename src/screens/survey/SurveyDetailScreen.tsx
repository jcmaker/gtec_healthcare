/**
 * SurveyDetailScreen — Individual survey questions
 *
 * TODO (API Integration):
 *   - GET /api/surveys/{id}/questions → replace dummySurveyQuestions[surveyId]
 *   - POST /api/surveys/{id}/responses { answers: SurveyAnswer[] }
 */
import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '../../components/common/Header';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { dummySurveyQuestions } from '../../data/dummy';
import { sanitize } from '../../services/diagnostic/sanitizer';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import type { SurveyAnswer, SurveyStackScreenProps } from '../../types';

export function SurveyDetailScreen({ route, navigation }: SurveyStackScreenProps<'SurveyDetail'>) {
  const { surveyId, surveyTitle } = route.params;

  // TODO: Replace with API call → GET /api/surveys/{id}/questions
  const questions = dummySurveyQuestions[surveyId] ?? [];
  const total = questions.length;

  const [answers, setAnswers] = useState<Record<string, SurveyAnswer>>({});
  const [submitting, setSubmitting] = useState(false);

  const answeredCount = Object.keys(answers).length;

  const setRadio = (questionId: string, value: string) =>
    setAnswers(prev => ({ ...prev, [questionId]: { questionId, value } }));

  const toggleCheckbox = (questionId: string, value: string) => {
    setAnswers(prev => {
      const existing = (prev[questionId]?.value as string[]) ?? [];
      const updated = existing.includes(value)
        ? existing.filter(v => v !== value)
        : [...existing, value];
      return { ...prev, [questionId]: { questionId, value: updated } };
    });
  };

  const setText = (questionId: string, value: string) =>
    setAnswers(prev => ({ ...prev, [questionId]: { questionId, value: sanitize(value) } }));

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      // TODO: Replace with API call → POST /api/surveys/{surveyId}/responses
      await new Promise(r => setTimeout(r, 600)); // simulate network delay
      Alert.alert('설문 완료', '설문이 성공적으로 제출되었습니다. 결과가 건강 리포트에 반영됩니다.', [
        { text: '확인', onPress: () => navigation.goBack() },
      ]);
    } catch {
      Alert.alert('제출 실패', '잠시 후 다시 시도해 주세요.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Header title={surveyTitle} onBack={() => navigation.goBack()} />

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBg}>
          <View style={[styles.progressFill, { width: `${(answeredCount / Math.max(total, 1)) * 100}%` }]} />
        </View>
        <Text style={styles.progressText}>{answeredCount} / {total}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {questions.map((q, idx) => (
          <Card key={q.id} style={styles.questionCard}>
            <Text style={styles.questionNum}>Q{idx + 1}</Text>
            <Text style={styles.questionText}>{q.text}</Text>

            {/* Radio */}
            {q.type === 'radio' && q.options && (
              <View style={styles.options}>
                {q.options.map(opt => {
                  const selected = answers[q.id]?.value === String(opt.value);
                  return (
                    <TouchableOpacity
                      key={opt.id}
                      style={[styles.optionRow, selected && styles.optionRowSelected]}
                      onPress={() => setRadio(q.id, String(opt.value))}
                    >
                      <View style={[styles.radio, selected && styles.radioSelected]}>
                        {selected && <View style={styles.radioDot} />}
                      </View>
                      <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* Checkbox */}
            {q.type === 'checkbox' && q.options && (
              <View style={styles.options}>
                {q.options.map(opt => {
                  const selected = ((answers[q.id]?.value as string[]) ?? []).includes(String(opt.value));
                  return (
                    <TouchableOpacity
                      key={opt.id}
                      style={[styles.optionRow, selected && styles.optionRowSelected]}
                      onPress={() => toggleCheckbox(q.id, String(opt.value))}
                    >
                      <View style={[styles.checkbox, selected && styles.checkboxSelected]}>
                        {selected && <Ionicons name="checkmark" size={14} color={colors.surface} />}
                      </View>
                      <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* Text */}
            {q.type === 'text' && (
              <TextInput
                style={styles.textInput}
                placeholder="자유롭게 입력해 주세요 (선택)"
                placeholderTextColor={colors.textLight}
                value={(answers[q.id]?.value as string) ?? ''}
                onChangeText={v => setText(q.id, v)}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            )}
          </Card>
        ))}

        <Button
          label="설문 제출하기"
          onPress={handleSubmit}
          size="large"
          loading={submitting}
          style={styles.submitButton}
        />
        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    backgroundColor: colors.surface,
  },
  progressBg: {
    flex: 1,
    height: 6,
    backgroundColor: colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: colors.primary, borderRadius: 3 },
  progressText: { ...typography.small, color: colors.textSecondary, minWidth: 36 },
  content: { padding: 16, gap: 16 },
  questionCard: { gap: 14 },
  questionNum: { ...typography.caption, color: colors.primary, fontWeight: '700' },
  questionText: { ...typography.bodyMedium, color: colors.textPrimary, lineHeight: 26 },
  options: { gap: 10 },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionRowSelected: { borderColor: colors.primary, backgroundColor: '#E3F2FD' },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.textLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: { borderColor: colors.primary },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: colors.textLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: { borderColor: colors.primary, backgroundColor: colors.primary },
  optionLabel: { ...typography.body, color: colors.textPrimary, flex: 1 },
  optionLabelSelected: { color: colors.primary, fontWeight: '500' },
  textInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 14,
    ...typography.body,
    color: colors.textPrimary,
    minHeight: 100,
  },
  submitButton: { marginTop: 8 },
});
