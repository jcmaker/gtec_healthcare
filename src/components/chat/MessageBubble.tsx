import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import type { ChatMessage } from '../../types/chat';

interface MessageBubbleProps {
  message: ChatMessage;
  isOwn: boolean;
}

export function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  const time = new Date(message.createdAt).toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <View style={[styles.container, isOwn ? styles.containerOwn : styles.containerOther]}>
      {!isOwn && <Text style={styles.senderName}>{message.senderName}</Text>}
      <View style={[styles.bubble, isOwn ? styles.bubbleOwn : styles.bubbleOther]}>
        <Text style={[styles.text, isOwn ? styles.textOwn : styles.textOther]}>
          {message.content}
        </Text>
      </View>
      <Text style={[styles.time, isOwn ? styles.timeOwn : styles.timeOther]}>{time}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 12, maxWidth: '80%' },
  containerOwn: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  containerOther: { alignSelf: 'flex-start', alignItems: 'flex-start' },
  senderName: { ...typography.caption, color: colors.textSecondary, marginBottom: 4, marginLeft: 4 },
  bubble: { padding: 12, borderRadius: 16, maxWidth: '100%' },
  bubbleOwn: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: colors.surface,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  text: { ...typography.body, lineHeight: 24 },
  textOwn: { color: colors.surface },
  textOther: { color: colors.textPrimary },
  time: { ...typography.caption, color: colors.textLight, marginTop: 4 },
  timeOwn: { marginRight: 4 },
  timeOther: { marginLeft: 4 },
});
