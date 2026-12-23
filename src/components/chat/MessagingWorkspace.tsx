'use client';

import {
  Badge,
  Button,
  Card,
  ChatWorkspaceSkeleton,
  EmptyState,
  ErrorBanner,
} from '@/components/common';
import { formatTime12h, getErrorMessage, getInitials } from '@/lib/format';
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
import { FormEvent, useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

// When the socket is not connected (e.g. on Vercel, which has no websockets),
// we fall back to asking the server for new messages every 5 seconds.
const POLL_INTERVAL_MS = 5000;

/**
 * Chat page used by both patients and doctors.
 *
 * How it works:
 * - Conversations and messages are loaded with React Query (REST API).
 * - A Socket.IO connection gives real-time "new_message" events.
 * - If the socket can't connect, React Query polls the API instead, so chat still works.
 */
export function MessagingWorkspace() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const appointmentIdParam = searchParams.get('appointmentId');
  const [selectedConvId, setSelectedConvId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
  const [chatError, setChatError] = useState('');

  const socketRef = useRef<Socket | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  // The name of the other person in a conversation
  const otherPersonName = (conv?: PopulatedConversation) =>
    user?.role === 'patient' ? conv?.doctorName || 'Doctor' : conv?.patientName || 'Patient';

  // ---------- 1. Load the conversation list ----------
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
    refetchInterval: socketConnected ? false : POLL_INTERVAL_MS,
  });

  // ---------- 2. Opened from an appointment (?appointmentId=...) -> open/create that chat ----------
  useEffect(() => {
    if (!appointmentIdParam) return;

    chatService
      .getOrCreateByAppointment(appointmentIdParam)
      .then((conv) => {
        setSelectedConvId(conv._id);
        queryClient.invalidateQueries({ queryKey: ['conversations'] });
      })
      .catch((err) => setChatError(getErrorMessage(err, 'Unable to open conversation')));
  }, [appointmentIdParam, queryClient]);

  // The open chat: the one the user clicked, otherwise the first one
  const activeConversationId = selectedConvId || conversations[0]?._id || '';
  const activeConversation = conversations.find((c) => c._id === activeConversationId);
  const activeCounterpartName = otherPersonName(activeConversation);

  // ---------- 3. Load messages of the open chat ----------
  const { data: messages = [] } = useQuery({
    queryKey: ['messages', activeConversationId],
    queryFn: () => chatService.getMessages(activeConversationId),
    enabled: Boolean(activeConversationId),
    refetchInterval: socketConnected ? false : POLL_INTERVAL_MS,
  });

  /** Adds a message to the cached list (skips it if we already have it). */
  const addMessageToCache = (msg: Message) => {
    queryClient.setQueryData<Message[]>(['messages', msg.conversationId], (old = []) =>
      old.some((m) => m._id === msg._id) ? old : [...old, msg]
    );
  };

  // ---------- 4. Connect the socket once when the page opens ----------
  useEffect(() => {
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000', {
      withCredentials: true,
    });
    socketRef.current = socket;

    socket.on('connect', () => setSocketConnected(true));
    socket.on('disconnect', () => setSocketConnected(false));
    socket.on('new_message', (msg: Message) => {
      addMessageToCache(msg);
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryClient]);

  // ---------- 5. Join the room of the open chat (again after every reconnect) ----------
  useEffect(() => {
    if (socketConnected && activeConversationId) {
      socketRef.current?.emit('join_conversation', activeConversationId);
    }
  }, [socketConnected, activeConversationId]);

  // Scroll to the newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ---------- 6. Send a message (socket if connected, otherwise REST API) ----------
  const submitMessageText = async (text: string) => {
    const message = text.trim();
    if (!message || !activeConversationId || sending) return;

    setSending(true);
    setChatError('');
    try {
      const socket = socketRef.current;
      if (socket?.connected) {
        // The server saves it and sends "new_message" back to everyone in the room (including us)
        await new Promise<void>((resolve, reject) => {
          socket.emit(
            'send_message',
            { conversationId: activeConversationId, message },
            (ack?: { ok: boolean; error?: string }) =>
              ack?.ok ? resolve() : reject(new Error(ack?.error || 'Failed to send message'))
          );
        });
      } else {
        const saved = await chatService.sendMessage(activeConversationId, message);
        addMessageToCache(saved);
      }
      setDraft('');
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    } catch (err) {
      setChatError(getErrorMessage(err, 'Unable to send message'));
    } finally {
      setSending(false);
    }
  };

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    submitMessageText(draft);
  };

  // Search box filters by the other person's name or the appointment date
  const search = searchTerm.trim().toLowerCase();
  const filteredConversations = conversations.filter(
    (conv) =>
      !search ||
      otherPersonName(conv).toLowerCase().includes(search) ||
      (conv.appointmentDate || '').includes(search)
  );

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
          {socketConnected ? 'Real-time connected' : 'Auto-refresh mode'}
        </div>
      </div>

      {chatError && <ErrorBanner message={chatError} />}

      {convLoading ? (
        <ChatWorkspaceSkeleton />
      ) : convError ? (
        <ErrorBanner
          message={getErrorMessage(convErrObj, 'Failed to load conversations')}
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
                  const counterpart = otherPersonName(conv);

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
