import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ChatMessage, ChatRoom } from '../types/chat';
import { chatService } from '../services/chat/ChatService';
import { useUser } from './UserContext';

interface ChatContextType {
  rooms: ChatRoom[];
  currentMessages: ChatMessage[];
  refreshRooms: () => void;
  loadMessages: (chatRoomId: string) => void;
  createRoom: () => ChatRoom | null;
  sendMessage: (chatRoomId: string, content: string, contentType?: 'text' | 'health_summary') => void;
  subscribeToRoom: (chatRoomId: string) => () => void;
  clearChat: () => void;
}

const ChatCtx = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const { user, isMember, registerLogoutCallback } = useUser();
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [currentMessages, setCurrentMessages] = useState<ChatMessage[]>([]);

  const refreshRooms = useCallback(() => {
    if (!user) return;
    setRooms(chatService.getRooms(user.id));
  }, [user]);

  const loadMessages = useCallback((chatRoomId: string) => {
    setCurrentMessages(chatService.getMessages(chatRoomId));
  }, []);

  const createRoom = useCallback((): ChatRoom | null => {
    if (!user || !isMember) return null;
    const room = chatService.createRoom(user.id, user.name);
    refreshRooms();
    return room;
  }, [user, isMember, refreshRooms]);

  const sendMessage = useCallback((chatRoomId: string, content: string, contentType: 'text' | 'health_summary' = 'text') => {
    if (!user) return;
    chatService.sendMessage(chatRoomId, user.id, user.name, content, contentType);
    setCurrentMessages(chatService.getMessages(chatRoomId));
  }, [user]);

  const subscribeToRoom = useCallback((chatRoomId: string) => {
    return chatService.subscribe(chatRoomId, () => {
      setCurrentMessages([...chatService.getMessages(chatRoomId)]);
    });
  }, []);

  const clearChat = useCallback(() => {
    setRooms([]);
    setCurrentMessages([]);
  }, []);

  // Clear on logout
  useEffect(() => {
    return registerLogoutCallback(clearChat);
  }, [registerLogoutCallback, clearChat]);

  return (
    <ChatCtx.Provider
      value={{
        rooms,
        currentMessages,
        refreshRooms,
        loadMessages,
        createRoom,
        sendMessage,
        subscribeToRoom,
        clearChat,
      }}
    >
      {children}
    </ChatCtx.Provider>
  );
}

export function useChat(): ChatContextType {
  const ctx = useContext(ChatCtx);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
}
