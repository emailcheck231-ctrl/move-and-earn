import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import {
  Conversation,
  Message,
  Agent,
  Alert,
  Metrics,
  UserRole,
  ConversationStatus,
  Priority,
  WebSocketMessage,
  TypingIndicator,
} from '../../../shared/types/chat';

// ============================================================================
// STORE INTERFACE
// ============================================================================

interface ChatStore {
  // State
  conversations: Conversation[];
  activeConversationId: string | null;
  messages: Message[];
  agents: Agent[];
  alerts: Alert[];
  metrics: Metrics | null;
  typingUsers: TypingIndicator[];
  isConnected: boolean;
  userId: string | null;
  wsUrl: string;

  // WebSocket
  connectWebSocket: (userId: string, url?: string) => Promise<void>;
  disconnectWebSocket: () => void;
  sendMessage: (conversationId: string, content: string, isPrivate?: boolean) => void;
  startTyping: (conversationId: string) => void;
  stopTyping: (conversationId: string) => void;
  markMessageAsRead: (conversationId: string, messageId: string) => void;
  changeConversationStatus: (conversationId: string, status: ConversationStatus) => void;

  // Conversation Management
  createConversation: (data: any) => Promise<Conversation | null>;
  setActiveConversation: (id: string | null) => void;
  updateConversation: (id: string, updates: any) => Promise<void>;
  loadConversations: () => Promise<void>;

  // Message Management
  addMessage: (message: Message) => void;
  loadMessages: (conversationId: string) => Promise<void>;

  // Alerts
  addAlert: (alert: Alert) => void;
  removeAlert: (alertId: string) => void;
  clearAlerts: () => void;

  // Metrics
  updateMetrics: (metrics: Metrics) => void;
  loadMetrics: () => Promise<void>;

  // Utility
  getConversation: (id: string) => Conversation | undefined;
  getUnreadCount: () => number;
  getActiveAgents: () => Agent[];
}

// ============================================================================
// ZUSTAND STORE
// ============================================================================

export const useChatStore = create<ChatStore>()(subscribeWithSelector((set, get) => {
  let ws: WebSocket | null = null;
  let reconnectAttempts = 0;
  const maxReconnectAttempts = 5;
  const reconnectDelay = 3000; // Start with 3s, exponential backoff

  const connectWebSocket = async (userId: string, url?: string) => {
    const wsUrl = url || import.meta.env.VITE_WS_URL || 'ws://localhost:3000/ws/chat';

    return new Promise((resolve, reject) => {
      try {
        const fullUrl = `${wsUrl}?userId=${userId}`;
        ws = new WebSocket(fullUrl);

        ws.onopen = () => {
          console.log('WebSocket connected');
          set({ isConnected: true, userId, wsUrl });
          reconnectAttempts = 0;
          resolve(undefined);
        };

        ws.onmessage = (event) => {
          try {
            const message: WebSocketMessage = JSON.parse(event.data);
            handleWebSocketMessage(message, set, get);
          } catch (error) {
            console.error('Failed to parse WebSocket message:', error);
          }
        };

        ws.onerror = (error) => {
          console.error('WebSocket error:', error);
          set({ isConnected: false });
          reject(error);
        };

        ws.onclose = () => {
          console.log('WebSocket disconnected');
          set({ isConnected: false });
          attemptReconnect(userId, url);
        };
      } catch (error) {
        console.error('Failed to connect WebSocket:', error);
        reject(error);
      }
    });
  };

  const attemptReconnect = (userId: string, url?: string) => {
    if (reconnectAttempts < maxReconnectAttempts) {
      reconnectAttempts++;
      const delay = reconnectDelay * Math.pow(2, reconnectAttempts - 1);
      console.log(`Attempting to reconnect in ${delay}ms (attempt ${reconnectAttempts})`);

      setTimeout(() => {
        connectWebSocket(userId, url).catch(error =>
          console.error('Reconnection failed:', error),
        );
      }, delay);
    } else {
      console.error('Max reconnection attempts reached');
    }
  };

  const disconnectWebSocket = () => {
    if (ws) {
      ws.close();
      ws = null;
    }
    set({ isConnected: false, userId: null });
  };

  const sendWebSocketMessage = (message: WebSocketMessage) => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket not connected');
    }
  };

  const sendMessage = (conversationId: string, content: string, isPrivate = false) => {
    sendWebSocketMessage({
      type: 'message:new',
      payload: { conversationId, content, messageType: 'outgoing', isPrivate },
      timestamp: Date.now(),
    });
  };

  const startTyping = (conversationId: string) => {
    sendWebSocketMessage({
      type: 'typing:start',
      payload: { conversationId },
      timestamp: Date.now(),
    });
  };

  const stopTyping = (conversationId: string) => {
    sendWebSocketMessage({
      type: 'typing:stop',
      payload: { conversationId },
      timestamp: Date.now(),
    });
  };

  const markMessageAsRead = (conversationId: string, messageId: string) => {
    sendWebSocketMessage({
      type: 'message:read',
      payload: { conversationId, messageId },
      timestamp: Date.now(),
    });
  };

  const changeConversationStatus = (conversationId: string, status: ConversationStatus) => {
    sendWebSocketMessage({
      type: 'conversation:status_changed',
      payload: { conversationId, status },
      timestamp: Date.now(),
    });
  };

  const createConversation = async (data: any) => {
    try {
      const response = await fetch('/api/chat/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to create conversation');

      const result = await response.json();
      const conversation = result.data;

      set(state => ({
        conversations: [...state.conversations, conversation],
      }));

      return conversation;
    } catch (error) {
      console.error('Error creating conversation:', error);
      return null;
    }
  };

  const setActiveConversation = (id: string | null) => {
    set({ activeConversationId: id });
  };

  const updateConversation = async (id: string, updates: any) => {
    try {
      const response = await fetch(`/api/chat/conversations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });

      if (!response.ok) throw new Error('Failed to update conversation');

      const result = await response.json();
      const updated = result.data;

      set(state => ({
        conversations: state.conversations.map(c => (c.id === id ? updated : c)),
      }));
    } catch (error) {
      console.error('Error updating conversation:', error);
    }
  };

  const loadConversations = async () => {
    try {
      const response = await fetch('/api/chat/conversations');
      if (!response.ok) throw new Error('Failed to load conversations');

      const result = await response.json();
      set({ conversations: result.data });
    } catch (error) {
      console.error('Error loading conversations:', error);
    }
  };

  const addMessage = (message: Message) => {
    set(state => {
      const conversation = state.conversations.find(c => c.id === message.conversationId);
      if (conversation) {
        conversation.messages.push(message);
        conversation.lastMessage = message.content;
        conversation.lastMessageAt = message.timestamp;
      }

      if (state.activeConversationId === message.conversationId) {
        return { messages: [...state.messages, message] };
      }

      return {};
    });
  };

  const loadMessages = async (conversationId: string) => {
    try {
      const response = await fetch(`/api/chat/conversations/${conversationId}/messages`);
      if (!response.ok) throw new Error('Failed to load messages');

      const result = await response.json();
      set({ messages: result.data });
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const addAlert = (alert: Alert) => {
    set(state => ({ alerts: [...state.alerts, alert] }));
  };

  const removeAlert = (alertId: string) => {
    set(state => ({
      alerts: state.alerts.filter(a => a.id !== alertId),
    }));
  };

  const clearAlerts = () => {
    set({ alerts: [] });
  };

  const updateMetrics = (metrics: Metrics) => {
    set({ metrics });
  };

  const loadMetrics = async () => {
    try {
      const response = await fetch('/api/chat/metrics');
      if (!response.ok) throw new Error('Failed to load metrics');

      const result = await response.json();
      set({ metrics: result.data });
    } catch (error) {
      console.error('Error loading metrics:', error);
    }
  };

  const getConversation = (id: string) => {
    return get().conversations.find(c => c.id === id);
  };

  const getUnreadCount = () => {
    return get().conversations.reduce((sum, c) => sum + c.unreadCount, 0);
  };

  const getActiveAgents = () => {
    return get().agents.filter(a => a.status === 'online');
  };

  return {
    // State
    conversations: [],
    activeConversationId: null,
    messages: [],
    agents: [],
    alerts: [],
    metrics: null,
    typingUsers: [],
    isConnected: false,
    userId: null,
    wsUrl: '',

    // WebSocket
    connectWebSocket,
    disconnectWebSocket,
    sendMessage,
    startTyping,
    stopTyping,
    markMessageAsRead,
    changeConversationStatus,

    // Conversation
    createConversation,
    setActiveConversation,
    updateConversation,
    loadConversations,

    // Messages
    addMessage,
    loadMessages,

    // Alerts
    addAlert,
    removeAlert,
    clearAlerts,

    // Metrics
    updateMetrics,
    loadMetrics,

    // Utility
    getConversation,
    getUnreadCount,
    getActiveAgents,
  };
}));

// ============================================================================
// MESSAGE HANDLERS
// ============================================================================

function handleWebSocketMessage(
  message: WebSocketMessage,
  set: any,
  get: any,
): void {
  const { type, payload } = message;

  switch (type) {
    case 'message:new':
      set((state: ChatStore) => ({
        messages: [...state.messages, payload],
      }));
      break;

    case 'typing:start':
      set((state: ChatStore) => ({
        typingUsers: [...state.typingUsers, payload],
      }));
      break;

    case 'typing:stop':
      set((state: ChatStore) => ({
        typingUsers: state.typingUsers.filter(
          u => !(u.conversationId === payload.conversationId && u.userId === payload.userId),
        ),
      }));
      break;

    case 'conversation:status_changed':
      set((state: ChatStore) => ({
        conversations: state.conversations.map(c =>
          c.id === payload.conversationId ? { ...c, status: payload.status } : c,
        ),
      }));
      break;

    case 'metrics:update':
      get().updateMetrics(payload);
      break;

    default:
      console.warn(`Unknown message type: ${type}`);
  }
}
