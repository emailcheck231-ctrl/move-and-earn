import express, { Router, Request, Response } from 'express';
import { Server as HTTPServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { v4 as uuid } from 'uuid';
import {
  Conversation,
  Message,
  Agent,
  Alert,
  Metrics,
  MessageType,
  ConversationStatus,
  Priority,
  UserRole,
  CreateMessageInput,
  UpdateConversationInput,
  CreateConversationInput,
  WebSocketMessage,
  TypingIndicator,
} from '../shared/types/chat';

// ============================================================================
// IN-MEMORY STORAGE (Replace with Database in Production)
// ============================================================================

class ChatStorage {
  private conversations = new Map<string, Conversation>();
  private agents = new Map<string, Agent>();
  private messages = new Map<string, Message[]>();
  private alerts = new Map<string, Alert[]>();
  private wsConnections = new Map<string, WebSocket>();

  // Conversations
  createConversation(data: CreateConversationInput): Conversation {
    const conversation: Conversation = {
      id: uuid(),
      uuid: uuid(),
      customerId: data.customerId,
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      status: 'open',
      priority: data.priority || 'medium',
      subject: data.subject,
      description: data.description,
      messages: [],
      unreadCount: 0,
      lastMessageAt: Date.now(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      tags: [],
      customAttributes: {},
    };
    this.conversations.set(conversation.id, conversation);
    return conversation;
  }

  getConversation(id: string): Conversation | undefined {
    return this.conversations.get(id);
  }

  getAllConversations(): Conversation[] {
    return Array.from(this.conversations.values());
  }

  updateConversation(
    id: string,
    updates: Partial<Conversation>,
  ): Conversation | undefined {
    const conversation = this.conversations.get(id);
    if (!conversation) return undefined;

    const updated = { ...conversation, ...updates, updatedAt: Date.now() };
    this.conversations.set(id, updated);
    return updated;
  }

  // Messages
  addMessage(conversationId: string, message: Message): Message {
    if (!this.messages.has(conversationId)) {
      this.messages.set(conversationId, []);
    }
    this.messages.get(conversationId)!.push(message);

    const conversation = this.conversations.get(conversationId);
    if (conversation) {
      conversation.lastMessage = message.content;
      conversation.lastMessageAt = message.timestamp;
      conversation.messages.push(message);
    }

    return message;
  }

  getMessages(conversationId: string): Message[] {
    return this.messages.get(conversationId) || [];
  }

  // Agents
  createAgent(agent: Agent): Agent {
    this.agents.set(agent.id, agent);
    return agent;
  }

  getAgent(id: string): Agent | undefined {
    return this.agents.get(id);
  }

  getAllAgents(): Agent[] {
    return Array.from(this.agents.values());
  }

  updateAgent(id: string, updates: Partial<Agent>): Agent | undefined {
    const agent = this.agents.get(id);
    if (!agent) return undefined;

    const updated = { ...agent, ...updates };
    this.agents.set(id, updated);
    return updated;
  }

  // Alerts
  addAlert(userId: string, alert: Alert): Alert {
    if (!this.alerts.has(userId)) {
      this.alerts.set(userId, []);
    }
    this.alerts.get(userId)!.push(alert);
    return alert;
  }

  getAlerts(userId: string): Alert[] {
    return this.alerts.get(userId) || [];
  }

  // WebSocket Connections
  addConnection(userId: string, ws: WebSocket): void {
    this.wsConnections.set(userId, ws);
  }

  removeConnection(userId: string): void {
    this.wsConnections.delete(userId);
  }

  getConnection(userId: string): WebSocket | undefined {
    return this.wsConnections.get(userId);
  }

  getAllConnections(): Map<string, WebSocket> {
    return this.wsConnections;
  }
}

// ============================================================================
// CHAT SERVER
// ============================================================================

const storage = new ChatStorage();
const typingIndicators = new Map<string, Set<string>>(); // conversationId -> Set of userIds typing

export function setupWebSocket(httpServer: HTTPServer): WebSocketServer {
  const wss = new WebSocketServer({ server: httpServer, path: '/ws/chat' });

  wss.on('connection', (ws: WebSocket, req) => {
    const url = new URL(req.url || '', 'ws://localhost');
    const userId = url.searchParams.get('userId');

    if (!userId) {
      ws.close(1008, 'userId parameter required');
      return;
    }

    storage.addConnection(userId, ws);
    console.log(`User ${userId} connected. Total connections: ${wss.clients.size}`);

    ws.on('message', (data) => {
      try {
        const message: WebSocketMessage = JSON.parse(data.toString());
        handleWebSocketMessage(userId, message, wss);
      } catch (error) {
        console.error('WebSocket message error:', error);
        ws.send(JSON.stringify({
          type: 'error:connection_failed',
          payload: { error: 'Invalid message format' },
          timestamp: Date.now(),
        }));
      }
    });

    ws.on('close', () => {
      storage.removeConnection(userId);
      console.log(`User ${userId} disconnected`);
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  });

  return wss;
}

// ============================================================================
// MESSAGE HANDLERS
// ============================================================================

function handleWebSocketMessage(
  userId: string,
  message: WebSocketMessage,
  wss: WebSocketServer,
): void {
  const { type, payload, id } = message;

  switch (type) {
    case 'message:new':
      handleNewMessage(userId, payload, wss, id);
      break;
    case 'typing:start':
      handleTypingStart(userId, payload, wss);
      break;
    case 'typing:stop':
      handleTypingStop(userId, payload, wss);
      break;
    case 'message:read':
      handleMessageRead(userId, payload, wss);
      break;
    case 'conversation:status_changed':
      handleStatusChange(userId, payload, wss);
      break;
    default:
      console.warn(`Unknown message type: ${type}`);
  }
}

function handleNewMessage(
  userId: string,
  payload: any,
  wss: WebSocketServer,
  messageId?: string,
): void {
  const { conversationId, content, messageType = 'outgoing', isPrivate = false } = payload;

  if (!conversationId) return;

  const conversation = storage.getConversation(conversationId);
  if (!conversation) return;

  const message: Message = {
    id: messageId || uuid(),
    conversationId,
    senderId: userId,
    senderName: 'User',
    senderRole: 'customer' as UserRole,
    content,
    messageType: messageType as MessageType,
    status: 'sent',
    timestamp: Date.now(),
    isPrivate,
  };

  storage.addMessage(conversationId, message);

  // Broadcast message to all connected clients
  broadcast(wss, {
    type: 'message:new',
    payload: message,
    timestamp: Date.now(),
  });
}

function handleTypingStart(
  userId: string,
  payload: any,
  wss: WebSocketServer,
): void {
  const { conversationId } = payload;

  if (!typingIndicators.has(conversationId)) {
    typingIndicators.set(conversationId, new Set());
  }
  typingIndicators.get(conversationId)!.add(userId);

  broadcast(wss, {
    type: 'typing:start',
    payload: { conversationId, userId },
    timestamp: Date.now(),
  });
}

function handleTypingStop(
  userId: string,
  payload: any,
  wss: WebSocketServer,
): void {
  const { conversationId } = payload;

  typingIndicators.get(conversationId)?.delete(userId);

  broadcast(wss, {
    type: 'typing:stop',
    payload: { conversationId, userId },
    timestamp: Date.now(),
  });
}

function handleMessageRead(
  userId: string,
  payload: any,
  wss: WebSocketServer,
): void {
  const { conversationId, messageId } = payload;

  broadcast(wss, {
    type: 'message:read',
    payload: { conversationId, messageId, userId },
    timestamp: Date.now(),
  });
}

function handleStatusChange(
  userId: string,
  payload: any,
  wss: WebSocketServer,
): void {
  const { conversationId, status } = payload;

  storage.updateConversation(conversationId, { status: status as ConversationStatus });

  broadcast(wss, {
    type: 'conversation:status_changed',
    payload: { conversationId, status },
    timestamp: Date.now(),
  });
}

// ============================================================================
// REST API ROUTES
// ============================================================================

export function createChatRouter(): Router {
  const router = express.Router();

  // Conversations
  router.post('/conversations', (req: Request, res: Response) => {
    try {
      const conversation = storage.createConversation(req.body);
      res.status(201).json({ success: true, data: conversation });
    } catch (error) {
      res.status(400).json({ success: false, error: String(error) });
    }
  });

  router.get('/conversations', (req: Request, res: Response) => {
    try {
      const conversations = storage.getAllConversations();
      res.json({ success: true, data: conversations });
    } catch (error) {
      res.status(500).json({ success: false, error: String(error) });
    }
  });

  router.get('/conversations/:id', (req: Request, res: Response) => {
    try {
      const conversation = storage.getConversation(req.params.id);
      if (!conversation) {
        res.status(404).json({ success: false, error: 'Conversation not found' });
        return;
      }
      res.json({ success: true, data: conversation });
    } catch (error) {
      res.status(500).json({ success: false, error: String(error) });
    }
  });

  router.patch('/conversations/:id', (req: Request, res: Response) => {
    try {
      const conversation = storage.updateConversation(req.params.id, req.body);
      if (!conversation) {
        res.status(404).json({ success: false, error: 'Conversation not found' });
        return;
      }
      res.json({ success: true, data: conversation });
    } catch (error) {
      res.status(500).json({ success: false, error: String(error) });
    }
  });

  // Messages
  router.post('/conversations/:id/messages', (req: Request, res: Response) => {
    try {
      const message: Message = {
        id: uuid(),
        conversationId: req.params.id,
        senderId: req.body.senderId || 'system',
        senderName: req.body.senderName || 'System',
        senderRole: req.body.senderRole || 'agent',
        content: req.body.content,
        messageType: req.body.messageType || 'outgoing',
        status: 'sent',
        timestamp: Date.now(),
        isPrivate: req.body.isPrivate || false,
      };

      const savedMessage = storage.addMessage(req.params.id, message);
      res.status(201).json({ success: true, data: savedMessage });
    } catch (error) {
      res.status(400).json({ success: false, error: String(error) });
    }
  });

  router.get('/conversations/:id/messages', (req: Request, res: Response) => {
    try {
      const messages = storage.getMessages(req.params.id);
      res.json({ success: true, data: messages });
    } catch (error) {
      res.status(500).json({ success: false, error: String(error) });
    }
  });

  // Metrics
  router.get('/metrics', (req: Request, res: Response) => {
    try {
      const conversations = storage.getAllConversations();
      const agents = storage.getAllAgents();
      const activeChats = conversations.filter(c => c.status === 'open').length;
      const totalMessages = Array.from(storage.getAllConversations())
        .reduce((sum, c) => sum + c.messages.length, 0);

      const metrics: Metrics = {
        activeChats,
        totalConversations: conversations.length,
        averageResponseTime: 2500,
        customerSatisfactionRate: 92,
        totalAgents: agents.length,
        availableAgents: agents.filter(a => a.status === 'online').length,
        messagesSentToday: totalMessages,
        conversationsResolvedToday: conversations.filter(c => c.status === 'resolved').length,
      };

      res.json({ success: true, data: metrics });
    } catch (error) {
      res.status(500).json({ success: false, error: String(error) });
    }
  });

  // Agents
  router.get('/agents', (req: Request, res: Response) => {
    try {
      const agents = storage.getAllAgents();
      res.json({ success: true, data: agents });
    } catch (error) {
      res.status(500).json({ success: false, error: String(error) });
    }
  });

  return router;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function broadcast(wss: WebSocketServer, message: WebSocketMessage): void {
  const data = JSON.stringify(message);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  });
}

export { storage };
