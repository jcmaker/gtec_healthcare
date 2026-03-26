import React, { useEffect } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '../../components/common/Header';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { useChat } from '../../context/ChatContext';
import { useUser } from '../../context/UserContext';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

export function ChatListScreen({ navigation }: { navigation: any }) {
  const { rooms, refreshRooms, createRoom } = useChat();
  const { user } = useUser();

  useEffect(() => {
    refreshRooms();
  }, [refreshRooms]);

  const handleNewChat = () => {
    const room = createRoom();
    if (room) {
      navigation.navigate('Chat', { chatRoomId: room.id });
    }
  };

  const formatTime = (dateStr?: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar style="dark" />
      <Header title="전문가 상담" onBack={() => navigation.goBack()} />

      <FlatList
        data={rooms}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <Button
            label="새 상담 시작하기"
            onPress={handleNewChat}
            size="large"
            style={styles.newChatButton}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="chatbubbles-outline" size={48} color={colors.textLight} />
            <Text style={styles.emptyTitle}>상담 내역이 없습니다</Text>
            <Text style={styles.emptyDesc}>새 상담을 시작하여 전문가와 대화해 보세요.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Card
            style={styles.roomCard}
            onPress={() => navigation.navigate('Chat', { chatRoomId: item.id })}
          >
            <View style={styles.roomHeader}>
              <View style={styles.avatarSmall}>
                <Ionicons name="person" size={18} color={colors.primary} />
              </View>
              <View style={styles.roomInfo}>
                <Text style={styles.roomName}>{item.specialistName}</Text>
                <Text style={styles.roomTitle}>{item.specialistTitle}</Text>
              </View>
              <Text style={styles.roomTime}>{formatTime(item.lastMessageAt)}</Text>
            </View>
            {item.lastMessage && (
              <Text style={styles.roomLastMsg} numberOfLines={1}>{item.lastMessage}</Text>
            )}
          </Card>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  list: { padding: 16, gap: 12 },
  newChatButton: { marginBottom: 8 },
  empty: { alignItems: 'center', paddingVertical: 48, gap: 8 },
  emptyTitle: { ...typography.bodyMedium, color: colors.textPrimary },
  emptyDesc: { ...typography.small, color: colors.textSecondary, textAlign: 'center' },
  roomCard: { gap: 8 },
  roomHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatarSmall: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E3F2FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  roomInfo: { flex: 1 },
  roomName: { ...typography.bodyMedium, color: colors.textPrimary },
  roomTitle: { ...typography.caption, color: colors.textSecondary },
  roomTime: { ...typography.caption, color: colors.textLight },
  roomLastMsg: { ...typography.small, color: colors.textSecondary, marginLeft: 52 },
});
