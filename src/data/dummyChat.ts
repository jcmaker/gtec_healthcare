import type { ChatRoom, ChatMessage } from '../types/chat';

export const dummySpecialists = [
  {
    id: 'spec-1',
    name: '박지영',
    title: '직업환경의학 전문의',
    hospital: '시화병원 산업보건센터',
  },
  {
    id: 'spec-2',
    name: '이상호',
    title: '정형외과 전문의',
    hospital: '중앙병원 정형외과',
  },
];

export const dummyChatRooms: ChatRoom[] = [
  {
    id: 'room-1',
    userId: 'user-001',
    specialistId: 'spec-1',
    specialistName: '박지영 전문의',
    specialistTitle: '직업환경의학 · 시화병원',
    status: 'active',
    lastMessage: '검진 결과를 확인했습니다. 추가 검사를 권장드립니다.',
    lastMessageAt: '2026-03-24T10:30:00',
    createdAt: '2026-03-20T09:00:00',
  },
];

export const dummyChatMessages: Record<string, ChatMessage[]> = {
  'room-1': [
    {
      id: 'msg-1',
      chatRoomId: 'room-1',
      senderId: 'spec-1',
      senderName: '박지영 전문의',
      senderRole: 'specialist',
      content: '안녕하세요. 건강 자가진단 결과를 확인했습니다.',
      contentType: 'text',
      createdAt: '2026-03-20T09:05:00',
    },
    {
      id: 'msg-2',
      chatRoomId: 'room-1',
      senderId: 'spec-1',
      senderName: '박지영 전문의',
      senderRole: 'specialist',
      content: '근골격계 영역에서 주의 수준이 관찰됩니다. 작업 환경을 조금 더 알려주시겠어요?',
      contentType: 'text',
      createdAt: '2026-03-20T09:06:00',
    },
    {
      id: 'msg-3',
      chatRoomId: 'room-1',
      senderId: 'user-001',
      senderName: '김민준',
      senderRole: 'user',
      content: '금속 가공 라인에서 일하고 있습니다. 최근 허리 통증이 심해졌어요.',
      contentType: 'text',
      createdAt: '2026-03-20T09:10:00',
    },
    {
      id: 'msg-4',
      chatRoomId: 'room-1',
      senderId: 'spec-1',
      senderName: '박지영 전문의',
      senderRole: 'specialist',
      content: '검진 결과를 확인했습니다. 추가 검사를 권장드립니다.',
      contentType: 'text',
      createdAt: '2026-03-24T10:30:00',
    },
  ],
};
