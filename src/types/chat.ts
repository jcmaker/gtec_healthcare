// ---------------------------------------------------------------------------
// Chat Types
// ---------------------------------------------------------------------------

export type ChatMessageContentType = 'text' | 'health_summary';

export interface ChatMessage {
  id: string;
  chatRoomId: string;
  senderId: string;
  senderName: string;
  senderRole: 'user' | 'specialist';
  content: string;
  contentType: ChatMessageContentType;
  createdAt: string;
}

export interface ChatRoom {
  id: string;
  userId: string;
  specialistId: string;
  specialistName: string;
  specialistTitle: string;
  status: 'active' | 'closed';
  lastMessage?: string;
  lastMessageAt?: string;
  createdAt: string;
}
