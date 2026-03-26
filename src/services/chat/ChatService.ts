/**
 * ChatService — Manages chat rooms and messages.
 *
 * TODO: Replace dummy data with Supabase Realtime:
 *   - supabase.channel('chat:room-id').on('INSERT', ...)
 *   - supabase.from('chat_messages').insert(...)
 */
import type { ChatMessage, ChatRoom } from '../../types/chat';
import { dummyChatRooms, dummyChatMessages, dummySpecialists } from '../../data/dummyChat';

class ChatServiceImpl {
  private rooms: ChatRoom[] = [...dummyChatRooms];
  private messages: Record<string, ChatMessage[]> = { ...dummyChatMessages };

  getRooms(userId: string): ChatRoom[] {
    return this.rooms.filter(r => r.userId === userId);
  }

  getMessages(chatRoomId: string): ChatMessage[] {
    return this.messages[chatRoomId] ?? [];
  }

  createRoom(userId: string, userName: string): ChatRoom {
    // Assign to first available specialist
    const specialist = dummySpecialists[0];
    const room: ChatRoom = {
      id: `room-${Date.now()}`,
      userId,
      specialistId: specialist.id,
      specialistName: `${specialist.name} 전문의`,
      specialistTitle: `${specialist.title} · ${specialist.hospital}`,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    this.rooms.push(room);
    this.messages[room.id] = [
      {
        id: `msg-${Date.now()}`,
        chatRoomId: room.id,
        senderId: specialist.id,
        senderName: `${specialist.name} 전문의`,
        senderRole: 'specialist',
        content: `안녕하세요, ${userName}님. ${specialist.name} 전문의입니다. 건강 상담을 도와드리겠습니다.`,
        contentType: 'text',
        createdAt: new Date().toISOString(),
      },
    ];
    return room;
  }

  sendMessage(chatRoomId: string, senderId: string, senderName: string, content: string, contentType: 'text' | 'health_summary' = 'text'): ChatMessage {
    const msg: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      chatRoomId,
      senderId,
      senderName,
      senderRole: 'user',
      content,
      contentType,
      createdAt: new Date().toISOString(),
    };
    if (!this.messages[chatRoomId]) {
      this.messages[chatRoomId] = [];
    }
    this.messages[chatRoomId].push(msg);

    // Update room last message
    const room = this.rooms.find(r => r.id === chatRoomId);
    if (room) {
      room.lastMessage = content;
      room.lastMessageAt = msg.createdAt;
    }

    // Simulate specialist auto-reply after a short delay
    setTimeout(() => {
      const reply: ChatMessage = {
        id: `msg-${Date.now()}-reply`,
        chatRoomId,
        senderId: room?.specialistId ?? 'spec-1',
        senderName: room?.specialistName ?? '전문의',
        senderRole: 'specialist',
        content: '확인했습니다. 추가 질문이 있으시면 편하게 물어보세요.',
        contentType: 'text',
        createdAt: new Date().toISOString(),
      };
      this.messages[chatRoomId].push(reply);
      // Notify subscribers
      this.notifySubscribers(chatRoomId);
    }, 1500);

    return msg;
  }

  // Simple subscription mechanism
  private subscribers: Map<string, Set<() => void>> = new Map();

  subscribe(chatRoomId: string, callback: () => void): () => void {
    if (!this.subscribers.has(chatRoomId)) {
      this.subscribers.set(chatRoomId, new Set());
    }
    this.subscribers.get(chatRoomId)!.add(callback);
    return () => {
      this.subscribers.get(chatRoomId)?.delete(callback);
    };
  }

  private notifySubscribers(chatRoomId: string) {
    this.subscribers.get(chatRoomId)?.forEach(cb => cb());
  }
}

export const chatService = new ChatServiceImpl();
