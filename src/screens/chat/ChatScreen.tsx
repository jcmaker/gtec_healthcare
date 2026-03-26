import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '../../components/common/Header';
import { MessageBubble } from '../../components/chat/MessageBubble';
import { HealthSummaryCard } from '../../components/chat/HealthSummaryCard';
import { useChat } from '../../context/ChatContext';
import { useDiagnostic } from '../../context/DiagnosticContext';
import { useUser } from '../../context/UserContext';
import { sanitize } from '../../services/diagnostic/sanitizer';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import type { ChatMessage } from '../../types/chat';

export function ChatScreen({ route, navigation }: { route: any; navigation: any }) {
  const { chatRoomId } = route.params;
  const { currentMessages, loadMessages, sendMessage, subscribeToRoom } = useChat();
  const { lastResult } = useDiagnostic();
  const { user } = useUser();
  const [text, setText] = useState('');
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    loadMessages(chatRoomId);
    const unsubscribe = subscribeToRoom(chatRoomId);
    return unsubscribe;
  }, [chatRoomId, loadMessages, subscribeToRoom]);

  const handleSend = useCallback(() => {
    const trimmed = sanitize(text.trim());
    if (!trimmed) return;
    sendMessage(chatRoomId, trimmed);
    setText('');
  }, [text, chatRoomId, sendMessage]);

  const handleSendHealthSummary = useCallback(() => {
    if (!lastResult) return;
    const summary = `건강 진단 요약\n종합 위험도: ${lastResult.overallRiskScore}점\n${lastResult.risks.map(r => `${r.diseaseName}: ${r.score}점`).join('\n')}`;
    sendMessage(chatRoomId, summary, 'health_summary');
  }, [chatRoomId, lastResult, sendMessage]);

  const renderMessage = useCallback(({ item }: { item: ChatMessage }) => {
    const isOwn = item.senderId === user?.id;
    return <MessageBubble message={item} isOwn={isOwn} />;
  }, [user?.id]);

  // Find the specialist name from the first specialist message
  const specialistName = currentMessages.find(m => m.senderRole === 'specialist')?.senderName ?? '전문가 상담';

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar style="dark" />
      <Header title={specialistName} onBack={() => navigation.goBack()} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatListRef}
          data={currentMessages}
          keyExtractor={item => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
          ListHeaderComponent={
            lastResult ? (
              <View style={styles.summaryContainer}>
                <HealthSummaryCard result={lastResult} />
                <TouchableOpacity style={styles.shareSummary} onPress={handleSendHealthSummary}>
                  <Ionicons name="share-outline" size={16} color={colors.primary} />
                </TouchableOpacity>
              </View>
            ) : null
          }
        />

        {/* Input bar */}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder="메시지를 입력하세요..."
            placeholderTextColor={colors.textLight}
            value={text}
            onChangeText={setText}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[styles.sendButton, !text.trim() && styles.sendButtonDisabled]}
            onPress={handleSend}
            disabled={!text.trim()}
          >
            <Ionicons name="send" size={20} color={text.trim() ? colors.surface : colors.textLight} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  messageList: { padding: 16, paddingBottom: 8 },
  summaryContainer: { marginBottom: 16, position: 'relative' },
  shareSummary: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 8,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.background,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxHeight: 100,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: { backgroundColor: colors.border },
});
