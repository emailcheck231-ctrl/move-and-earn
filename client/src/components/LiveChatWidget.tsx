import React, { useEffect, useState } from 'react';
import { MessageCircle, X, Send, Loader } from 'lucide-react';
import { useChatStore } from '@/store/useChatStore';

interface LiveChatWidgetProps {
  userId: string;
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
}

export function LiveChatWidget({
  userId,
  position = 'bottom-right',
}: LiveChatWidgetProps) {
  const {
    connectWebSocket,
    disconnectWebSocket,
    conversations,
    activeConversationId,
    setActiveConversation,
    messages,
    sendMessage,
    createConversation,
    isConnected,
  } = useChatStore();

  const [isOpen, setIsOpen] = useState(false);
  const [messageInput, setMessageInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    connectWebSocket(userId);
    return () => {
      disconnectWebSocket();
    };
  }, [userId, connectWebSocket, disconnectWebSocket]);

  useEffect(() => {
    setUnreadCount(
      conversations.reduce((sum, c) => sum + c.unreadCount, 0),
    );
  }, [conversations]);

  const handleSendMessage = async () => {
    if (!messageInput.trim()) return;

    setIsLoading(true);

    try {
      let conversationId = activeConversationId;

      if (!conversationId) {
        const conversation = await createConversation({
          customerId: userId,
          customerName: 'User',
          customerEmail: 'user@example.com',
          subject: 'Chat Support',
        });

        if (conversation) {
          conversationId = conversation.id;
          setActiveConversation(conversationId);
        }
      }

      if (conversationId) {
        sendMessage(conversationId, messageInput);
        setMessageInput('');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const activeConversation = conversations.find(c => c.id === activeConversationId);
  const positionClasses = {
    'bottom-right': 'bottom-6 right-6',
    'bottom-left': 'bottom-6 left-6',
    'top-right': 'top-6 right-6',
    'top-left': 'top-6 left-6',
  };

  return (
    <>
      {/* Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className={`fixed ${positionClasses[position]} z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-r from-amber-500 to-teal-500 text-white shadow-lg transition-all hover:scale-110`}
        >
          <div className="relative">
            <MessageCircle className="h-6 w-6" />
            {unreadCount > 0 && (
              <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </div>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div
          className={`fixed ${positionClasses[position]} z-50 flex h-[600px] w-[400px] flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-2xl`}
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-amber-500 to-teal-500 px-4 py-4 text-white">
            <div>
              <h3 className="font-semibold">Live Support</h3>
              <p className="text-sm opacity-90">
                {isConnected ? 'Online' : 'Connecting...'}
              </p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="rounded-full p-1 hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto space-y-4 bg-gray-50 p-4">
            {messages.length === 0 ? (
              <div className="flex h-full items-center justify-center text-center text-gray-500">
                <div>
                  <MessageCircle className="mx-auto mb-2 h-12 w-12 opacity-20" />
                  <p>No messages yet</p>
                  <p className="text-sm">Start the conversation!</p>
                </div>
              </div>
            ) : (
              messages.map(message => (
                <div
                  key={message.id}
                  className={`flex ${message.senderRole === 'customer' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs rounded-lg px-4 py-2 ${
                      message.senderRole === 'customer'
                        ? 'bg-gradient-to-r from-amber-500 to-teal-500 text-white'
                        : 'bg-gray-200 text-gray-900'
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <p className="mt-1 text-xs opacity-70">
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Input Area */}
          <div className="border-t border-gray-200 bg-white p-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={messageInput}
                onChange={e => setMessageInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message..."
                className="flex-1 rounded-lg border border-gray-300 px-4 py-2 focus:border-teal-500 focus:outline-none"
              />
              <button
                onClick={handleSendMessage}
                disabled={isLoading || !isConnected}
                className="flex items-center justify-center rounded-lg bg-gradient-to-r from-amber-500 to-teal-500 px-4 py-2 text-white disabled:opacity-50"
              >
                {isLoading ? (
                  <Loader className="h-5 w-5 animate-spin" />
                ) : (
                  <Send className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
