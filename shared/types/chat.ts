import { z } from 'zod';

// ============================================================================
// CORE TYPES
// ============================================================================

export type MessageType = 'incoming' | 'outgoing' | 'activity' | 'template';
export type ConversationStatus = 'open' | 'pending' | 'resolved' | 'waiting' | 'snoozed';
export type UserRole = 'agent' | 'customer' | 'admin' | 'support';
export type AlertType = 'success' | 'error' | 'warning' | 'info' | 'chat';
export type Priority = 'low' | 'medium' | 'high' | 'urgent';

// ============================================================================
// MESSAGE SCHEMA
// ============================================================================

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  senderAvatar?: string;
  content: string;
  messageType: MessageType;
  status: 'sent' | 'delivered' | 'read' | 'failed';
  timestamp: number;
  editedAt?: number;
  attachments?: Attachment[];
  isPrivate: boolean;
  reactions?: Record<string, string[]>; // emoji -> userIds
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
  uploadedAt: number;
}

// ============================================================================
// CONVERSATION SCHEMA
// ============================================================================

export interface Conversation {
  id: string;
  uuid: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerAvatar?: string;
  agentId?: string;
  agentName?: string;
  status: ConversationStatus;
  priority: Priority;
  subject?: string;
  description?: string;
  messages: Message[];
  unreadCount: number;
  lastMessage?: string;
  lastMessageAt: number;
  createdAt: number;
  updatedAt: number;
  resolvedAt?: number;
  tags: string[];
  customAttributes?: Record<string, any>;
}

// ============================================================================
// AGENT SCHEMA
// ============================================================================

export interface Agent {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: UserRole;
  status: 'online' | 'offline' | 'away' | 'busy';
  availability: 'available' | 'unavailable';
  currentConversations: string[]; // conversation IDs
  maxConversations: number;
  responseTime: number; // milliseconds
  satisfactionRating: number; // 1-5
  totalResolvedTickets: number;
  createdAt: number;
}

// ============================================================================
// ALERT SCHEMA
// ============================================================================

export interface Alert {
  id: string;
  type: AlertType;
  title: string;
  message: string;
  timestamp: number;
  duration?: number; // milliseconds, undefined = sticky
  icon?: string;
  actions?: AlertAction[];
  read: boolean;
  userId: string;
}

export interface AlertAction {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
}

// ============================================================================
// METRICS & ANALYTICS
// ============================================================================

export interface Metrics {
  activeChats: number;
  totalConversations: number;
  averageResponseTime: number; // seconds
  customerSatisfactionRate: number; // percentage
  totalAgents: number;
  availableAgents: number;
  messagesSentToday: number;
  conversationsResolvedToday: number;
}

export interface ChartData {
  timestamp: number;
  activeChats: number;
  avgResponseTime: number;
  satisfaction: number;
}

export interface AgentMetrics {
  agentId: string;
  agentName: string;
  activeConversations: number;
  totalResolvedTickets: number;
  averageResponseTime: number; // seconds
  satisfactionRating: number; // 1-5
  status: 'online' | 'offline' | 'away' | 'busy';
}

// ============================================================================
// WEBSOCKET EVENTS
// ============================================================================

export interface WebSocketMessage<T = any> {
  type: string;
  payload: T;
  timestamp: number;
  id?: string;
}

export type WSEventType =
  | 'message:new'
  | 'message:updated'
  | 'message:deleted'
  | 'message:read'
  | 'typing:start'
  | 'typing:stop'
  | 'conversation:created'
  | 'conversation:updated'
  | 'conversation:closed'
  | 'conversation:status_changed'
  | 'conversation:assigned'
  | 'agent:status_changed'
  | 'agent:presence:online'
  | 'agent:presence:offline'
  | 'notification:new'
  | 'metrics:update'
  | 'error:connection_failed';

export interface TypingIndicator {
  conversationId: string;
  userId: string;
  userName: string;
}

// ============================================================================
// API REQUEST/RESPONSE SCHEMAS
// ============================================================================

export const CreateMessageSchema = z.object({
  conversationId: z.string().uuid(),
  content: z.string().min(1).max(5000),
  messageType: z.enum(['incoming', 'outgoing', 'activity', 'template']),
  attachments: z.array(z.object({
    name: z.string(),
    url: z.string().url(),
    type: z.string(),
    size: z.number(),
  })).optional(),
  isPrivate: z.boolean().default(false),
});

export const UpdateConversationSchema = z.object({
  status: z.enum(['open', 'pending', 'resolved', 'waiting', 'snoozed']).optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  agentId: z.string().optional(),
  tags: z.array(z.string()).optional(),
  customAttributes: z.record(z.any()).optional(),
});

export const CreateConversationSchema = z.object({
  customerId: z.string(),
  customerName: z.string(),
  customerEmail: z.string().email(),
  subject: z.string().optional(),
  description: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
});

export type CreateMessageInput = z.infer<typeof CreateMessageSchema>;
export type UpdateConversationInput = z.infer<typeof UpdateConversationSchema>;
export type CreateConversationInput = z.infer<typeof CreateConversationSchema>;

// ============================================================================
// FILTER & QUERY TYPES
// ============================================================================

export interface ConversationFilter {
  status?: ConversationStatus;
  priority?: Priority;
  agentId?: string;
  tags?: string[];
  search?: string;
  dateFrom?: number;
  dateTo?: number;
}

export interface PaginationParams {
  page: number;
  limit: number;
  sort?: 'recent' | 'oldest' | 'priority';
}

// ============================================================================
// AUTOMATION RULES
// ============================================================================

export interface AutomationRule {
  id: string;
  name: string;
  trigger: 'conversation_created' | 'priority_changed' | 'long_wait' | 'csat_low';
  condition: Record<string, any>;
  action: 'assign_to_agent' | 'change_priority' | 'send_message' | 'close_conversation';
  actionData: Record<string, any>;
  enabled: boolean;
  createdAt: number;
}

// ============================================================================
// RESPONSE TYPES
// ============================================================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}
