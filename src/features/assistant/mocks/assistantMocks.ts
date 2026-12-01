import { ASSISTANT } from '@/constants/constants';
import type { ChatRequest, ChatResponse } from '../types/assistant.types';

const MOCK_SESSION_ID = 101;

export async function getMockAssistantResponse(request: ChatRequest): Promise<ChatResponse> {
  await new Promise((resolve) => setTimeout(resolve, ASSISTANT.MOCK_DELAY_MS));

  const trimmed = request.message.trim().toLowerCase();

  if (trimmed.includes('task') && !trimmed.includes('create')) {
    return {
      session_id: MOCK_SESSION_ID,
      response_type: ASSISTANT.RESPONSE_TYPES.CHAT,
      response:
        'Mock reply: You currently have open tasks assigned across active Techspear projects. Rich result cards will render here in FD004.',
      data: null,
    };
  }

  if (trimmed.includes('project')) {
    return {
      session_id: MOCK_SESSION_ID,
      response_type: ASSISTANT.RESPONSE_TYPES.CHAT,
      response:
        'Mock reply: Here is a quick text summary of your active projects while the live API is being built.',
      data: null,
    };
  }

  if (trimmed.includes('create')) {
    return {
      session_id: MOCK_SESSION_ID,
      response_type: ASSISTANT.RESPONSE_TYPES.CHAT,
      response:
        'Mock reply: Creation form slots arrive in FD005 and FD006. Your request was received cleanly.',
      data: null,
    };
  }

  return {
    session_id: MOCK_SESSION_ID,
    response_type: ASSISTANT.RESPONSE_TYPES.CHAT,
    response: `Mock reply for "${request.message.trim()}". The assistant shell is connected to mock responses.`,
    data: null,
  };
}
