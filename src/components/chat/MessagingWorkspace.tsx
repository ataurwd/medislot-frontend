'use client';

import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  LoadingSkeleton,
} from '@/components/common';
import { useAuth } from '@/providers/AuthProvider';
import { chatService, PopulatedConversation } from '@/services/chat.service';
import { Message } from '@/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { MessageSquare, Send } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export function MessagingWorkspace() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const appointmentIdParam = searchParams.get('appointmentId');
  const [selectedConvId, setSelectedConvId] = useState<string>('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState('');

  const socketRef = useRef<Socket | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const {
    data: conversations = [],
    isLoading: convLoading,
    isError: convError,
    error: convErrObj,
    refetch: refetchConversations,
  } = useQuery({
    queryKey: ['conversations'],
    queryFn: () => chatService.getMyConversations(),
    retry: false,
  });

  // Auto-open conversation if appointmentId is provided
  useEffect(() => {
    if (!appointmentIdParam) return;
    let active = true;
    chatService
      .getOrCreateByAppointment(appointmentIdParam)
      .then((conv) => {
        if (!active) return;
        setSelectedConvId(conv._id);
        queryClient.invalidateQueries({ queryKey: ['conversations'] });
      })
      .catch((err) => {
        if (!active) return;
        setChatError(err instanceof Error ? err.message : 'Unable to open conversation');
      });
    return () => {
      active = false;
    };
  }, [appointmentIdParam, queryClient]);

  // Select first conversation by default
  const activeConversationId = selectedConvId || conversations[0]?._id || '';

  // Load message history when active conversation changes
  useEffect(() => {
    if (!activeConversationId) {
      setMessages([]);
      return;
    }

    let active = true;
    chatService
      .getMessages(activeConversationId)
      .then((data) => {
        if (!active) return;
        setMessages(data);
        queryClient.invalidateQueries({ queryKey: ['conversations'] });
      })
      .catch((err) => {
        if (!active) return;
        setChatError(err instanceof Error ? err.message : 'Failed to load messages');
      });

    return () => {
      active = false;
    };
  }, [activeConversationId, queryClient]);

  // Connect Socket.IO and join active room
  useEffect(() => {
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';
    const socket = io(socketUrl, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('new_message', (incoming: Message) => {
      if (incoming.conversationId === activeConversationId) {
        setMessages((prev) =>
          prev.some((m) => m._id === incoming._id) ? prev : [...prev, incoming]
        );
      }
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [activeConversationId, queryClient]);

  useEffect(() => {
    if (activeConversationId && socketRef.current) {
      socketRef.current.emit('join_conversation', activeConversationId);
    }
  }, [activeConversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || !activeConversationId || sending) return;

    setSending(true);
    setChatError('');
    try {
      if (socketRef.current?.connected) {
        await new Promise<void>((resolve, reject) => {
          socketRef.current!.emit(
            'send_message',
            { conversationId: activeConversationId, message: trimmed },
            (ack?: { ok: boolean; error?: string }) => {
              if (ack?.ok) resolve();
              else reject(new Error(ack?.error || 'Failed to send message'));
            }
          );
        });
      } else {
        const saved = await chatService.sendMessage(activeConversationId, trimmed);
        setMessages((prev) => [...prev, saved]);
      }
      setDraft('');
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Unable to send message');
    } finally {
      setSending(false);
    }
  };

  const activeConversation: PopulatedConversation | undefined = conversations.find(
    (c) => c._id === activeConversationId
  );

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="primary">Private Messaging</Badge>
        <h1 className="mt-2 text-2xl font-bold text-navy">Messages</h1>
      </div>

      {chatError && <ErrorBanner message={chatError} />}

      {convLoading ? (
        <LoadingSkeleton className="h-96" />
      ) : convError ? (
        <ErrorBanner
          message={convErrObj instanceof Error ? convErrObj.message : 'Failed to load conversations'}
          onRetry={() => refetchConversations()}
        />
      ) : conversations.length === 0 ? (
        <EmptyState
          title="No conversations yet"
          description="Conversations are created from your appointments. Open an appointment and click Message."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Conversation List */}
          <Card className="divide-y divide-slate-100 overflow-hidden lg:col-span-4">
            {conversations.map((conv) => {
              const isSelected = conv._id === activeConversationId;
              const counterpart =
                user?.role === 'patient'
                  ? conv.doctorName || 'Doctor'
                  : conv.patientName || 'Patient';

              return (
                <button
                  key={conv._id}
                  type="button"
                  onClick={() => setSelectedConvId(conv._id)}
                  className={`flex w-full items-start justify-between gap-3 p-4 text-left transition-colors ${
                    isSelected ? 'bg-primary-soft/80' : 'hover:bg-lavender-soft/50'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy">{counterpart}</p>
                    {conv.appointmentDate && (
                      <p className="text-xs text-primary">
                        {conv.appointmentDate} &middot; {conv.appointmentStartAt}
                      </p>
                    )}
                    <p className="mt-1 truncate text-xs text-muted">
                      {conv.lastMessage || 'No messages yet'}
                    </p>
                  </div>
                  {(conv.unreadCount ?? 0) > 0 && (
                    <Badge variant="primary">{conv.unreadCount}</Badge>
                  )}
                </button>
              );
            })}
          </Card>

          {/* Active Chat Window */}
          <Card className="flex h-[520px] flex-col lg:col-span-8">
            <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3.5">
              <MessageSquare className="h-4 w-4 text-primary" />
              <span className="text-sm font-semibold text-navy">
                {user?.role === 'patient'
                  ? activeConversation?.doctorName || 'Doctor'
                  : activeConversation?.patientName || 'Patient'}
              </span>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {messages.length === 0 ? (
                <p className="text-center text-sm text-muted">
                  Start the conversation by sending a message below.
                </p>
              ) : (
                messages.map((msg) => {
                  const isMine = msg.senderId === user?._id;
                  return (
                    <div
                      key={msg._id}
                      className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                          isMine
                            ? 'bg-primary text-white'
                            : 'bg-lavender text-navy'
                        }`}
                      >
                        <p>{msg.message}</p>
                        <p
                          className={`mt-1 text-[10px] ${
                            isMine ? 'text-white/75' : 'text-muted'
                          }`}
                        >
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-slate-100 p-4"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 rounded-full border border-slate-200 bg-background px-4 py-2 text-sm text-navy focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <Button type="submit" size="sm" isLoading={sending} disabled={!draft.trim()}>
                <Send className="h-4 w-4" />
                Send
              </Button>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
