import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import type { DiseaseRisk } from '../../types/diagnostic';

interface RiskBarChartProps {
  risks: DiseaseRisk[];
}

const BAR_MAX_WIDTH = 200;

function levelColor(level: 'low' | 'medium' | 'high') {
  if (level === 'low') return colors.success;
  if (level === 'medium') return colors.warning;
  return colors.danger;
}

export function RiskBarChart({ risks }: RiskBarChartProps) {
  return (
    <View style={styles.container}>
      {risks.map(risk => {
        const c = levelColor(risk.level);
        const barWidth = Math.max((risk.score / 100) * BAR_MAX_WIDTH, 4);
        return (
          <View key={risk.diseaseId} style={styles.row}>
            <Text style={styles.label} numberOfLines={1}>{risk.diseaseName}</Text>
            <View style={styles.barBg}>
              <View style={[styles.barFill, { width: barWidth, backgroundColor: c }]} />
            </View>
            <Text style={[styles.score, { color: c }]}>{risk.score}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  label: { ...typography.small, color: colors.textPrimary, width: 80 },
  barBg: {
    flex: 1,
    height: 12,
    backgroundColor: colors.border,
    borderRadius: 6,
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: 6 },
  score: { ...typography.smallMedium, fontWeight: '700', width: 30, textAlign: 'right' },
});
