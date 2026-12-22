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
import {
  Calendar,
  Check,
  CheckCheck,
  MessageSquare,
  Search,
  Send,
} from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function formatTime12h(time24?: string): string {
  if (!time24 || !time24.includes(':')) return time24 || '';
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${mStr} ${suffix}`;
}

export function MessagingWorkspace() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const appointmentIdParam = searchParams.get('appointmentId');
  const [selectedConvId, setSelectedConvId] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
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

  const filteredConversations = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((conv) => {
      const counterpart =
        user?.role === 'patient'
          ? conv.doctorName || 'Doctor'
          : conv.patientName || 'Patient';
      return (
        counterpart.toLowerCase().includes(q) ||
        (conv.appointmentDate || '').toLowerCase().includes(q)
      );
    });
  }, [conversations, searchTerm, user?.role]);

  const activeConversationId = selectedConvId || conversations[0]?._id || '';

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

  useEffect(() => {
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';
    const socket = io(socketUrl, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('connect', () => setSocketConnected(true));
    socket.on('disconnect', () => setSocketConnected(false));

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
      setSocketConnected(false);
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

  const submitMessageText = async (text: string) => {
    const trimmed = text.trim();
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

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    await submitMessageText(draft);
  };

  const activeConversation: PopulatedConversation | undefined = conversations.find(
    (c) => c._id === activeConversationId
  );

  const activeCounterpartName =
    user?.role === 'patient'
      ? activeConversation?.doctorName || 'Doctor'
      : activeConversation?.patientName || 'Patient';

  const quickPrompts =
    user?.role === 'doctor'
      ? [
          'Hello! How can I help you today?',
          'Please share your current symptoms before our visit.',
        ]
      : [
          'Hello Doctor, I have a question before my appointment.',
          'Thank you for confirming my time slot!',
        ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <Badge variant="primary">Private Messaging</Badge>
          <h1 className="mt-1.5 text-2xl font-bold text-navy">Messages</h1>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-muted">
          <span
            className={`h-2 w-2 rounded-full ${
              socketConnected ? 'bg-emerald-500' : 'bg-amber-400'
            }`}
          />
          {socketConnected ? 'Real-time connected' : 'Connecting...'}
        </div>
      </div>

      {chatError && <ErrorBanner message={chatError} />}

      {convLoading ? (
        <LoadingSkeleton className="h-[560px]" />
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
        <Card className="grid h-[calc(100vh-220px)] min-h-[540px] overflow-hidden lg:grid-cols-12">
          {/* Left Pane: Conversation List */}
          <div className="flex flex-col border-b border-slate-200/80 bg-surface lg:col-span-4 lg:border-b-0 lg:border-r">
            <div className="border-b border-slate-100 p-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search conversations..."
                  className="w-full rounded-full border border-slate-200 bg-background py-2 pl-9 pr-4 text-xs text-navy placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <div className="flex-1 divide-y divide-slate-100 overflow-y-auto">
              {filteredConversations.length === 0 ? (
                <p className="p-6 text-center text-xs text-muted">
                  No matching conversations found.
                </p>
              ) : (
                filteredConversations.map((conv) => {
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
                      className={`flex w-full items-start gap-3 border-l-4 px-4 py-3.5 text-left transition-colors ${
                        isSelected
                          ? 'border-l-primary bg-primary-soft/60'
                          : 'border-l-transparent hover:bg-lavender-soft/40'
                      }`}
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">
                        {getInitials(counterpart)}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-semibold text-navy">
                            {counterpart}
                          </p>
                          {(conv.unreadCount ?? 0) > 0 && (
                            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-white">
                              {conv.unreadCount}
                            </span>
                          )}
                        </div>

                        {conv.appointmentDate && (
                          <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-primary">
                            <Calendar className="h-3 w-3" />
                            {conv.appointmentDate} &middot; {formatTime12h(conv.appointmentStartAt)}
                          </p>
                        )}

                        <p className="mt-1 truncate text-xs text-muted">
                          {conv.lastMessage || 'No messages yet'}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Pane: Active Chat Window */}
          <div className="flex min-h-0 flex-col bg-background/60 lg:col-span-8">
            {/* Chat Header */}
            <div className="flex items-center justify-between border-b border-slate-200/80 bg-surface px-5 py-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                  {getInitials(activeCounterpartName)}
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-navy">{activeCounterpartName}</h2>
                  <p className="text-xs text-muted">
                    {user?.role === 'patient' ? 'Assigned Doctor' : 'Patient'}
                  </p>
                </div>
              </div>

              {activeConversation?.appointmentDate && (
                <Badge variant="lavender">
                  <Calendar className="mr-1 h-3 w-3" />
                  {activeConversation.appointmentDate} &middot;{' '}
                  {formatTime12h(activeConversation.appointmentStartAt)}
                </Badge>
              )}
            </div>

            {/* Messages Area */}
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {messages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft text-primary">
                    <MessageSquare className="h-6 w-6" />
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-navy">
                    Start chatting with {activeCounterpartName}
                  </h3>
                  <p className="mt-1 max-w-xs text-xs text-muted">
                    Messages in this thread are private between you and{' '}
                    {activeCounterpartName}.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {quickPrompts.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => submitMessageText(prompt)}
                        className="rounded-full border border-slate-200 bg-surface px-3.5 py-1.5 text-xs font-medium text-navy transition-colors hover:border-primary/40 hover:bg-primary-soft"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMine = msg.senderId === user?._id;
                  return (
                    <div
                      key={msg._id}
                      className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                          isMine
                            ? 'rounded-br-sm bg-primary text-white'
                            : 'rounded-bl-sm border border-slate-200/80 bg-surface text-navy'
                        }`}
                      >
                        <p className="leading-relaxed">{msg.message}</p>
                        <div
                          className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                            isMine ? 'text-white/75' : 'text-muted'
                          }`}
                        >
                          <span>
                            {new Date(msg.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                          {isMine &&
                            (msg.isRead ? (
                              <CheckCheck className="h-3 w-3" />
                            ) : (
                              <Check className="h-3 w-3" />
                            ))}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSend}
              className="flex items-center gap-2.5 border-t border-slate-200/80 bg-surface p-3.5"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Write a message to ${activeCounterpartName}...`}
                className="flex-1 rounded-full border border-slate-200 bg-background px-4 py-2.5 text-sm text-navy placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <Button type="submit" size="md" isLoading={sending} disabled={!draft.trim()}>
                <Send className="h-4 w-4" />
                Send
              </Button>
            </form>
          </div>
        </Card>
      )}
    </div>
  );
}
