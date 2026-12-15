import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  MessageSquare,
  RefreshCw,
  Send,
} from "lucide-react";
import { conversationsApi } from "../../api/conversations.js";
import { getErrorMessage } from "../../api/client.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { Avatar } from "../../components/ui/Avatar.jsx";
import { Alert } from "../../components/ui/Alert.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { EmptyState } from "../../components/ui/EmptyState.jsx";
import { Skeleton } from "../../components/ui/Spinner.jsx";
import { formatDateTime, formatRelativeTime, getDisplayName } from "../../utils/format.js";

const CONVERSATION_POLL = 15000;
const MESSAGE_POLL = 8000;

export const MessagesPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get("conversation") || "";
  const [conversations, setConversations] = useState([]);
  const [conversationsLoading, setConversationsLoading] = useState(true);
  const [conversationsError, setConversationsError] = useState("");
  const [messages, setMessages] = useState([]);
  const [participant, setParticipant] = useState(null);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState("");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);
  const lastMessageId = messages[messages.length - 1]?.id;

  const refreshUnread = useCallback(async () => {
    try {
      const count = await conversationsApi.unreadCount();
      window.dispatchEvent(new CustomEvent("stagefinder:unread", { detail: count }));
    } catch {
      return;
    }
  }, []);

  const loadConversations = useCallback(async (silent = false) => {
    if (!silent) {
      setConversationsLoading(true);
    }

    try {
      const data = await conversationsApi.list({ limit: 50 });
      setConversations(data.conversations || []);
      setConversationsError("");
    } catch (error) {
      if (!silent) {
        setConversationsError(getErrorMessage(error));
      }
    } finally {
      if (!silent) {
        setConversationsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadConversations();
    const interval = window.setInterval(() => loadConversations(true), CONVERSATION_POLL);

    return () => {
      window.clearInterval(interval);
    };
  }, [loadConversations]);

  useEffect(() => {
    if (
      selectedId ||
      conversations.length === 0 ||
      !window.matchMedia("(min-width: 1024px)").matches
    ) {
      return;
    }

    setSearchParams({ conversation: conversations[0].id }, { replace: true });
  }, [selectedId, conversations, setSearchParams]);

  useEffect(() => {
    if (!selectedId) {
      setMessages([]);
      setParticipant(null);
      setMessagesError("");
      return;
    }

    let active = true;
    setMessages([]);
    setParticipant(null);
    setMessagesError("");
    setMessagesLoading(true);
    setDraft("");

    const loadMessages = async (silent = false) => {
      try {
        const data = await conversationsApi.messages(selectedId, { limit: 50 });

        if (!active) {
          return;
        }

        setMessages(data.messages || []);
        setParticipant(data.participant);
        setMessagesError("");

        const hasUnread = (data.messages || []).some(
          (message) => message.receiverId === user.id && !message.isRead,
        );

        if (hasUnread) {
          await conversationsApi.markRead(selectedId);

          if (!active) {
            return;
          }

          setConversations((current) =>
            current.map((conversation) =>
              conversation.id === selectedId ? { ...conversation, unreadCount: 0 } : conversation,
            ),
          );
          refreshUnread();
        }
      } catch (error) {
        if (active) {
          setMessagesError(getErrorMessage(error));
        }
      } finally {
        if (active && !silent) {
          setMessagesLoading(false);
        }
      }
    };

    setMessagesLoading(true);
    loadMessages(false);
    const interval = window.setInterval(() => loadMessages(true), MESSAGE_POLL);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [selectedId, user.id, refreshUnread]);

  useEffect(() => {
    if (lastMessageId) {
      endRef.current?.scrollIntoView({ block: "end" });
    }
  }, [lastMessageId, selectedId]);

  const selectConversation = (conversationId) => {
    setSearchParams({ conversation: conversationId });
  };

  const sendMessage = async (event) => {
    event.preventDefault();
    const content = draft.trim();

    if (!content || !selectedId || sending) {
      return;
    }

    setSending(true);

    try {
      const message = await conversationsApi.send(selectedId, content);
      setMessages((current) => [...current, message]);
      setDraft("");
      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === selectedId
            ? {
                ...conversation,
                lastMessage: {
                  id: message.id,
                  content: message.content,
                  senderId: message.senderId,
                  isRead: message.isRead,
                  createdAt: message.createdAt,
                },
                lastMessageAt: message.createdAt,
              }
            : conversation,
        ),
      );
    } catch (error) {
      showToast(getErrorMessage(error, "Unable to send your message."), "error");
    } finally {
      setSending(false);
    }
  };

  const selectedConversation = conversations.find(
    (conversation) => conversation.id === selectedId,
  );

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">Inbox</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Messages
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Conversations between students and companies stay in one thread.
        </p>
      </div>

      <div className="grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card lg:h-[calc(100vh-12rem)] lg:grid-cols-[20rem_minmax(0,1fr)]">
        <aside
          className={`${
            selectedId ? "hidden lg:flex" : "flex"
          } min-h-0 flex-col border-r border-slate-200`}
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-slate-900">Conversations</p>
              <p className="text-xs text-slate-400">{conversations.length} total</p>
            </div>
            <button
              type="button"
              onClick={() => loadConversations()}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              aria-label="Refresh conversations"
            >
              <RefreshCw className={`h-4 w-4 ${conversationsLoading ? "animate-spin" : ""}`} />
            </button>
          </div>

          <div className="max-h-[60vh] flex-1 overflow-y-auto lg:max-h-none">
            {conversationsError ? (
              <div className="p-4">
                <Alert type="error">{conversationsError}</Alert>
              </div>
            ) : null}

            {conversationsLoading && conversations.length === 0 ? (
              <div className="space-y-3 p-4">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-3 w-2/3" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            {!conversationsLoading && conversations.length === 0 ? (
              <div className="p-4">
                <EmptyState
                  icon={MessageSquare}
                  title="No conversations yet"
                  description="Contact a company from an internship page or an applicant from their application."
                  className="border-0 px-2 py-8"
                />
              </div>
            ) : null}

            {conversations.map((conversation) => {
              const isActive = conversation.id === selectedId;
              const otherName = getDisplayName(conversation.participant);
              const lastMessage = conversation.lastMessage;
              const preview = lastMessage
                ? `${lastMessage.senderId === user.id ? "You: " : ""}${lastMessage.content}`
                : "Start the conversation";

              return (
                <button
                  key={conversation.id}
                  type="button"
                  onClick={() => selectConversation(conversation.id)}
                  className={`flex w-full items-start gap-3 border-b border-slate-50 px-4 py-3 text-left transition ${
                    isActive ? "bg-brand-50/70" : "hover:bg-slate-50"
                  }`}
                >
                  <Avatar name={otherName} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-slate-900">{otherName}</p>
                      <span className="shrink-0 text-[11px] text-slate-400">
                        {conversation.lastMessageAt
                          ? formatRelativeTime(conversation.lastMessageAt)
                          : ""}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2">
                      <p
                        className={`truncate text-xs ${
                          conversation.unreadCount > 0
                            ? "font-semibold text-slate-700"
                            : "text-slate-500"
                        }`}
                      >
                        {preview}
                      </p>
                      {conversation.unreadCount > 0 ? (
                        <span className="inline-flex min-w-5 shrink-0 items-center justify-center rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                          {conversation.unreadCount > 99 ? "99+" : conversation.unreadCount}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        <section
          className={`${
            selectedId ? "flex" : "hidden lg:flex"
          } min-h-[70vh] min-w-0 flex-col lg:min-h-0`}
        >
          {selectedId ? (
            <>
              <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
                <button
                  type="button"
                  onClick={() => setSearchParams({}, { replace: true })}
                  className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 lg:hidden"
                  aria-label="Back to conversations"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <Avatar
                  name={getDisplayName(participant || selectedConversation?.participant)}
                  size="md"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {getDisplayName(participant || selectedConversation?.participant)}
                  </p>
                  <p className="text-xs capitalize text-slate-400">
                    {(participant || selectedConversation?.participant)?.role || "Conversation"}
                  </p>
                </div>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 px-4 py-4">
                {messagesLoading && messages.length === 0 ? (
                  <div className="space-y-3">
                    {Array.from({ length: 4 }).map((_, index) => (
                      <Skeleton
                        key={index}
                        className={`h-12 ${index % 2 === 0 ? "w-2/3" : "ml-auto w-1/2"}`}
                      />
                    ))}
                  </div>
                ) : null}

                {messagesError ? <Alert type="error">{messagesError}</Alert> : null}

                {!messagesLoading && !messagesError && messages.length === 0 ? (
                  <div className="flex h-full min-h-[24rem] items-center justify-center">
                    <EmptyState
                      icon={MessageSquare}
                      title="No messages yet"
                      description="Send the first message to introduce yourself."
                      className="border-0 bg-transparent px-4 py-10"
                    />
                  </div>
                ) : null}

                {messages.map((message) => {
                  const mine = message.senderId === user.id;
                  const senderName = message.sender
                    ? getDisplayName(message.sender)
                    : mine
                      ? "You"
                      : getDisplayName(participant);

                  return (
                    <div
                      key={message.id}
                      className={`flex ${mine ? "justify-end" : "justify-start"}`}
                    >
                      <div className={`max-w-[85%] sm:max-w-[70%] ${mine ? "items-end" : "items-start"}`}>
                        <div
                          className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
                            mine
                              ? "rounded-br-md bg-brand-600 text-white"
                              : "rounded-bl-md border border-slate-200 bg-white text-slate-700"
                          }`}
                        >
                          <p className="whitespace-pre-line break-words">{message.content}</p>
                        </div>
                        <p
                          className={`mt-1 text-[11px] text-slate-400 ${
                            mine ? "text-right" : ""
                          }`}
                          title={formatDateTime(message.createdAt)}
                        >
                          {senderName} · {formatRelativeTime(message.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={endRef} />
              </div>

              <form onSubmit={sendMessage} className="border-t border-slate-200 p-3">
                <div className="flex items-end gap-2">
                  <textarea
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && !event.shiftKey) {
                        event.preventDefault();
                        event.currentTarget.form?.requestSubmit();
                      }
                    }}
                    rows={2}
                    maxLength={2000}
                    placeholder="Write a message…"
                    aria-label="Message"
                    className="input min-h-[3rem] flex-1 resize-none"
                  />
                  <Button type="submit" loading={sending} disabled={!draft.trim()}>
                    <Send className="h-4 w-4" />
                    <span className="hidden sm:inline">Send</span>
                  </Button>
                </div>
                <p className="mt-1 text-right text-[11px] text-slate-400">{draft.length}/2000</p>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-6">
              <EmptyState
                icon={MessageSquare}
                title="Select a conversation"
                description="Choose a thread from the list to read and reply."
                className="w-full max-w-md border-0"
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
