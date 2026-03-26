import React, { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '../../components/common/Header';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { useDiagnostic } from '../../context/DiagnosticContext';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import type { SurveyStackScreenProps } from '../../types';

export function DiagnosticQuizScreen({ navigation }: SurveyStackScreenProps<'DiagnosticQuiz'>) {
  const { engine, finishSession } = useDiagnostic();
  const [currentIdx, setCurrentIdx] = useState(0);
  // Force re-render when answers change (engine is mutable)
  const [, setTick] = useState(0);

  const visibleSteps = useMemo(
    () => engine?.getVisibleSteps() ?? [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [engine, currentIdx, setTick],
  );

  const step = visibleSteps[currentIdx];
  const total = visibleSteps.length;
  const progress = total > 0 ? ((currentIdx + 1) / total) * 100 : 0;

  const currentAnswer = step ? engine?.getAnswer(step.id) : undefined;

  const handleRadio = useCallback((value: string) => {
    if (!engine || !step) return;
    engine.submitAnswer(step.id, value);
    setTick(t => t + 1);
  }, [engine, step]);

  const handleCheckbox = useCallback((value: string) => {
    if (!engine || !step) return;
    const existing = (engine.getAnswer(step.id)?.value as string[]) ?? [];
    const updated = existing.includes(value)
      ? existing.filter(v => v !== value)
      : [...existing, value];
    engine.submitAnswer(step.id, updated);
    setTick(t => t + 1);
  }, [engine, step]);

  const handleText = useCallback((value: string) => {
    if (!engine || !step) return;
    engine.submitAnswer(step.id, value);
    setTick(t => t + 1);
  }, [engine, step]);

  const handleNext = () => {
    if (currentIdx < total - 1) {
      setCurrentIdx(prev => prev + 1);
    } else {
      // Last question — calculate result
      const result = finishSession();
      if (result) {
        navigation.replace('DiagnosticResult', { sessionId: result.sessionId });
      }
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) setCurrentIdx(prev => prev - 1);
  };

  const handleBack = () => {
    Alert.alert(
      '진단 중단',
      '진단을 중단하시겠습니까? 현재까지의 답변은 저장되지 않습니다.',
      [
        { text: '계속하기', style: 'cancel' },
        { text: '중단', style: 'destructive', onPress: () => navigation.goBack() },
      ],
    );
  };

  if (!engine || !step) {
    return (
      <SafeAreaView style={styles.safe}>
        <Header title="건강 자가진단" onBack={() => navigation.goBack()} />
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>진단 세션을 시작해 주세요.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const hasAnswer = !!currentAnswer;
  const isLast = currentIdx === total - 1;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar style="dark" />
      <Header title="건강 자가진단" onBack={handleBack} />

      {/* Progress */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBg}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.progressText}>{currentIdx + 1} / {total}</Text>
      </View>

      <View style={styles.content}>
        <Card style={styles.questionCard}>
          <Text style={styles.questionNum}>Q{currentIdx + 1}</Text>
          <Text style={styles.questionText}>{step.text}</Text>

          {/* Radio */}
          {step.type === 'radio' && step.options && (
            <View style={styles.options}>
              {step.options.map(opt => {
                const selected = currentAnswer?.value === opt.value;
                return (
                  <TouchableOpacity
                    key={opt.id}
                    style={[styles.optionRow, selected && styles.optionRowSelected]}
                    onPress={() => handleRadio(opt.value)}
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
          {step.type === 'checkbox' && step.options && (
            <View style={styles.options}>
              {step.options.map(opt => {
                const vals = (currentAnswer?.value as string[]) ?? [];
                const selected = vals.includes(opt.value);
                return (
                  <TouchableOpacity
                    key={opt.id}
                    style={[styles.optionRow, selected && styles.optionRowSelected]}
                    onPress={() => handleCheckbox(opt.value)}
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

          {/* Scale (Likert 0~5) */}
          {step.type === 'scale' && step.options && (
            <View style={styles.scaleContainer}>
              <View style={styles.scaleRow}>
                {step.options.map(opt => {
                  const selected = currentAnswer?.value === opt.value;
                  return (
                    <TouchableOpacity
                      key={opt.id}
                      style={[styles.scaleButton, selected && styles.scaleButtonSelected]}
                      onPress={() => handleRadio(opt.value)}
                    >
                      <Text style={[styles.scaleButtonText, selected && styles.scaleButtonTextSelected]}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <View style={styles.scaleLabels}>
                <Text style={styles.scaleLabelText}>매우 그렇지 않다</Text>
                <Text style={styles.scaleLabelText}>매우 그렇다</Text>
              </View>
            </View>
          )}

          {/* Text */}
          {step.type === 'text' && (
            <TextInput
              style={styles.textInput}
              placeholder="자유롭게 입력해 주세요 (선택)"
              placeholderTextColor={colors.textLight}
              value={(currentAnswer?.value as string) ?? ''}
              onChangeText={handleText}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              maxLength={500}
            />
          )}
        </Card>

        {/* Navigation buttons */}
        <View style={styles.navRow}>
          <TouchableOpacity
            style={[styles.navButton, currentIdx === 0 && styles.navButtonDisabled]}
            onPress={handlePrev}
            disabled={currentIdx === 0}
          >
            <Ionicons name="chevron-back" size={20} color={currentIdx === 0 ? colors.textLight : colors.textPrimary} />
            <Text style={[styles.navButtonText, currentIdx === 0 && styles.navButtonTextDisabled]}>이전</Text>
          </TouchableOpacity>

          <Button
            label={isLast ? '결과 보기' : '다음'}
            onPress={handleNext}
            size="medium"
            disabled={!hasAnswer && step.type !== 'text'}
            style={styles.nextButton}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { ...typography.body, color: colors.textSecondary },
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
  content: { flex: 1, padding: 16, justifyContent: 'space-between' },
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
  scaleContainer: { gap: 8 },
  scaleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  scaleButton: {
    flex: 1,
    aspectRatio: 1,
    maxWidth: 48,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scaleButtonSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  scaleButtonText: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  scaleButtonTextSelected: {
    color: colors.surface,
  },
  scaleLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  scaleLabelText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  navButtonDisabled: { opacity: 0.4 },
  navButtonText: { ...typography.bodyMedium, color: colors.textPrimary },
  navButtonTextDisabled: { color: colors.textLight },
  nextButton: { minWidth: 120 },
});
