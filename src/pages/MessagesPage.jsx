import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AnswerEditorTools from '../components/AnswerEditorTools';
import AuthModal from '../components/AuthModal';
import AttachmentGallery from '../components/AttachmentGallery';
import { useImageDropTarget } from '../components/ImageDropZone';
import Layout from '../components/Layout';
import PreviewText from '../components/PreviewText';
import RichText from '../components/RichText';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { avatarBg } from '../utils/avatarColor';
import { formatQuestionCreatedAt } from '../utils/dateTime';
import { prepareForumImages } from '../utils/forumImage';
import { isPageInUse } from '../utils/liveUpdates';

const BACKEND = ''; // the API is on the same address as the site

function Icon({ name, size = 18 }) {
  const paths = {
    message: "M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8Z",
    search: "m21 21-4.3-4.3M10.8 18a7.2 7.2 0 1 1 0-14.4 7.2 7.2 0 0 1 0 14.4Z",
    send: "M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z",
    users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
    image: "M21 15V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4ZM3 16l5-5 4 4 3-3 6 6M8.5 8.5h.01",
    x: "M18 6 6 18M6 6l12 12",
    back: "m15 5-7 7 7 7",
    formula: "M3 13h3l3 7 5-16h7",
    reply: "m9 7-5 5 5 5M4 12h10a6 6 0 0 1 6 6v1",
    sent: "m5 12.5 4.5 4.5L19 7",
    seen: "m1.5 12.5 4.5 4.5L15.5 7M11.5 16l1 1L22 7",
  };

  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
      width={size}
    >
      <path d={paths[name]} />
    </svg>
  );
}

function Avatar({ image, initials, name, online = false }) {
  return (
    <span
      className={`avatar ${online ? 'is-online' : ''}`}
      title={name}
      style={{ background: avatarBg(initials), color: '#fff', border: 'none' }}
    >
      {image ? <img alt="" src={image} /> : initials}
      {online && <span className="avatar__status" />}
    </span>
  );
}

// One tick: sent. Two ticks: the other person has opened the chat and seen it.
function Ticks({ readAt }) {
  const { t } = useLanguage();
  const label = t(readAt ? 'messages.seen' : 'messages.sent');
  return (
    <span aria-label={label} className={`chat-ticks ${readAt ? 'is-seen' : ''}`} role="img" title={label}>
      <Icon name={readAt ? 'seen' : 'sent'} size={17} />
    </span>
  );
}

function ReplySnippet({ reply }) {
  const { t } = useLanguage();
  return (
    <>
      <b>{reply.sender_name}</b>
      <span>{reply.body ? <PreviewText chemistry={false} text={reply.body} /> : t('composer.image')}</span>
    </>
  );
}

// Swiping a message to the left on a phone answers it, as in Telegram.
function swipeToReply(onReply) {
  let start = null;
  let shift = 0;
  const finish = (event) => {
    const bubble = event.currentTarget;
    bubble.style.transform = '';
    if (start && shift < -50 && event.type === 'touchend') onReply();
    start = null;
    shift = 0;
  };
  return {
    onTouchStart: (event) => {
      if (event.touches.length !== 1 || event.target.closest('.katex-display, table, pre')) return;
      start = { x: event.touches[0].clientX, y: event.touches[0].clientY };
    },
    onTouchMove: (event) => {
      if (!start) return;
      const x = event.touches[0].clientX - start.x;
      const y = event.touches[0].clientY - start.y;
      if (!shift && Math.abs(y) > 10 && Math.abs(y) > Math.abs(x)) { start = null; return; }
      if (!shift && x > -12) return;
      shift = Math.max(-72, Math.min(0, x));
      event.currentTarget.style.transform = `translateX(${shift}px)`;
    },
    onTouchEnd: finish,
    onTouchCancel: finish,
  };
}

function upsertConversation(list, conversation) {
  if (!conversation?.id) return list;
  const next = [conversation, ...list.filter((item) => item.id !== conversation.id)];
  return next.sort((first, second) => {
    const firstTime = first.lastMessage?.created_at || first.updated_at;
    const secondTime = second.lastMessage?.created_at || second.updated_at;
    return new Date(secondTime) - new Date(firstTime);
  });
}

function toDate(iso) {
  const date = new Date(iso || NaN);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatTime(iso) {
  const date = toDate(iso);
  return date ? `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}` : '';
}

// Today's chats show the time, older ones the date.
function formatListTime(iso) {
  const date = toDate(iso);
  if (!date) return '';
  if (date.toDateString() === new Date().toDateString()) return formatTime(iso);
  return `${String(date.getDate()).padStart(2, '0')}.${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function dayLabel(iso, language, t) {
  const date = toDate(iso);
  if (!date) return '';
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === new Date().toDateString()) return t('messages.today');
  if (date.toDateString() === yesterday.toDateString()) return t('messages.yesterday');
  return formatQuestionCreatedAt(iso, language);
}

// A phone shows either the chat list or one chat, so no chat is opened (and marked as read) by itself.
const isPhone = () => window.matchMedia('(max-width: 760px)').matches;

function totalUnread(conversations) {
  return conversations.reduce((sum, item) => sum + Number(item.unread_count || 0), 0);
}

function emitUnreadCount(conversations) {
  window.dispatchEvent(new CustomEvent('ximor:messages-unread', {
    detail: { count: totalUnread(conversations) },
  }));
}

export default function MessagesPage({ theme, onThemeToggle }) {
  const navigate = useNavigate();
  const { user, token, authHeaders } = useAuth();
  const { language, t } = useLanguage();
  const [showAuth, setShowAuth] = useState(false);
  const [query, setQuery] = useState('');
  const [contacts, setContacts] = useState(null); // people found by the search, null while there is none
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [startingId, setStartingId] = useState(null);
  const [draft, setDraft] = useState('');
  const [draftImages, setDraftImages] = useState([]);
  const [sending, setSending] = useState(false);
  const [replyTo, setReplyTo] = useState(null);
  const [pickedId, setPickedId] = useState(null);
  const [error, setError] = useState('');
  const draftRef = useRef(null);
  const bodyRef = useRef(null);
  const fileRef = useRef(null);
  const stickToEndRef = useRef(true);
  const bodyHeightRef = useRef(0);
  const draftsRef = useRef(new Map());
  const activeIdRef = useRef(null);
  activeIdRef.current = activeConversationId;
  const loadedRef = useRef(false);
  const startedIdRef = useRef(null);
  const [toolsOpen, setToolsOpen] = useState(false);

  // The number on the Messages tab always follows the list on this page.
  useEffect(() => {
    if (loadedRef.current) emitUnreadCount(conversations);
  }, [conversations]);

  const activeConversation = useMemo(
    () => conversations.find((item) => item.id === activeConversationId) || null,
    [activeConversationId, conversations]
  );

  const lastMessagePreview = (conversation) => {
    if (!conversation.lastMessage) return t('messages.noMessages');
    const sender = conversation.lastMessage.is_mine
      ? t('messages.youPrefix')
      : `${conversation.otherUser.name}: `;
    const text = conversation.lastMessage.body || (
      conversation.lastMessage.images?.length ? t('composer.image') : ''
    );
    return (
      <span className="message-preview">
        <b>{sender}</b>
        <PreviewText chemistry={false} text={text} />
      </span>
    );
  };

  const search = query.trim().replace(/^@/, '').toLowerCase();
  const matches = (person) => `${person.name} ${person.username}`.toLowerCase().includes(search);
  const shownConversations = conversations.filter((item) => item.lastMessage && matches(item.otherUser));
  const shownContacts = contacts?.filter((person) => !shownConversations.some((item) => item.otherUser.id === person.id));

  const loadContacts = useCallback(async (term, signal) => {
    try {
      const response = await fetch(`${BACKEND}/api/messages/users?q=${encodeURIComponent(term)}`, {
        headers: authHeaders(),
        signal,
      });
      if (!response.ok) throw new Error('contacts failed');
      const data = await response.json();
      setContacts(Array.isArray(data.users) ? data.users : []);
    } catch {
      if (!signal.aborted) setContacts([]);
    }
  }, [authHeaders]);

  const loadConversations = useCallback(async () => {
    if (!token) return [];
    const response = await fetch(`${BACKEND}/api/messages/conversations`, {
      headers: authHeaders(),
    });
    if (!response.ok) throw new Error('conversations failed');
    const data = await response.json();
    const next = Array.isArray(data.conversations) ? data.conversations : [];
    loadedRef.current = true;
    // A chat just opened from the search has no messages, so the server does not list it yet.
    setConversations((current) => {
      const started = current.find((item) => item.id === startedIdRef.current && item.id === activeIdRef.current);
      return started && !next.some((item) => item.id === started.id) ? [started, ...next] : next;
    });
    setActiveConversationId((current) => (
      current && (current === startedIdRef.current || next.some((item) => item.id === current)) ? current : isPhone() ? null : next[0]?.id ?? null
    ));
    return next;
  }, [authHeaders, token]);

  const loadMessages = useCallback(async (conversationId, options = {}) => {
    if (!token || !conversationId) return;
    if (!options.silent) setMessagesLoading(true);
    try {
      const response = await fetch(`${BACKEND}/api/messages/conversations/${conversationId}/messages`, {
        headers: authHeaders(),
      });
      if (!response.ok) throw new Error('messages failed');
      const data = await response.json();
      if (activeIdRef.current !== conversationId) return;
      setMessages(Array.isArray(data.messages) ? data.messages : []);
      if (data.conversation) {
        setConversations((current) => upsertConversation(current, data.conversation));
      }
      setError('');
    } catch {
      if (!options.silent) setError(t('messages.loadError'));
    } finally {
      if (!options.silent) setMessagesLoading(false);
    }
  }, [authHeaders, t, token]);

  useEffect(() => {
    if (!token) {
      setContacts(null);
      setConversations([]);
      setMessages([]);
      setActiveConversationId(null);
      setLoading(false);
      return undefined;
    }

    let active = true;
    setLoading(true);
    loadConversations()
      .catch(() => { if (active) setError(t('messages.loadError')); })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [loadConversations, t, token]);

  useEffect(() => {
    setContacts(null);
    if (!token || search.length < 2) return undefined;
    const controller = new AbortController();
    const timer = window.setTimeout(() => loadContacts(search, controller.signal), 250);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [loadContacts, search, token]);

  useEffect(() => {
    setMessages([]);
    stickToEndRef.current = true;
    if (!activeConversationId) return;
    // Opening a chat clears its number at once, without waiting for the server.
    setConversations((current) => current.map((item) => (
      item.id === activeConversationId && item.unread_count ? { ...item, unread_count: 0 } : item
    )));
    loadMessages(activeConversationId);
  }, [activeConversationId, loadMessages]);

  useEffect(() => {
    if (!token) return undefined;
    // Loading messages marks them as seen, so a tab in the background only refreshes the list.
    // They go first: a list loaded before that would bring the old number back.
    const refresh = async () => {
      if (activeConversationId && !document.hidden) {
        await loadMessages(activeConversationId, { silent: true });
      }
      loadConversations().catch(() => {});
    };
    const onVisible = () => { if (!document.hidden) refresh(); };
    const timer = window.setInterval(() => { if (isPageInUse()) loadConversations().catch(() => {}); }, 60_000); // who is online
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('ximor:messages-changed', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('ximor:messages-changed', refresh);
    };
  }, [activeConversationId, loadConversations, loadMessages, token]);

  // Only the message list scrolls, never the page. It follows new messages unless the reader has scrolled up.
  const scrollToEnd = useCallback(() => {
    const body = bodyRef.current;
    if (body && stickToEndRef.current) body.scrollTop = body.scrollHeight;
  }, []);

  useLayoutEffect(scrollToEnd, [activeConversationId, messages.length, scrollToEnd]);

  const hasThread = Boolean(activeConversation);
  useEffect(() => {
    if (!hasThread || !bodyRef.current) return undefined;
    const observer = new ResizeObserver(() => {
      scrollToEnd();
      bodyHeightRef.current = bodyRef.current?.clientHeight || 0;
    });
    observer.observe(bodyRef.current);
    return () => observer.disconnect();
  }, [hasThread, scrollToEnd]);

  // The on-screen keyboard covers part of the page; the chat shrinks to the part that stays visible.
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!hasThread || !viewport) return undefined;
    const root = document.documentElement;
    const fit = () => {
      if (viewport.scale > 1.01) return;
      root.style.setProperty('--chat-height', `${viewport.height}px`);
      if (isPhone()) window.scrollTo(0, 0);
    };
    fit();
    viewport.addEventListener('resize', fit);
    viewport.addEventListener('scroll', fit);
    return () => {
      viewport.removeEventListener('resize', fit);
      viewport.removeEventListener('scroll', fit);
      root.style.removeProperty('--chat-height');
    };
  }, [hasThread]);

  // The field grows with the text, then scrolls inside itself.
  useLayoutEffect(() => {
    const field = draftRef.current;
    if (!field) return;
    field.style.height = 'auto';
    field.style.height = `${Math.min(field.scrollHeight, 160)}px`;
    scrollToEnd();
  }, [draft, hasThread, replyTo, scrollToEnd]);

  // Unsent text and photos stay with the person they were meant for.
  const latestDraftRef = useRef(null);
  latestDraftRef.current = { draft, draftImages, replyTo };
  useLayoutEffect(() => {
    const drafts = draftsRef.current;
    const saved = drafts.get(activeConversationId);
    setDraft(saved?.draft || '');
    setDraftImages(saved?.draftImages || []);
    setReplyTo(saved?.replyTo || null);
    setPickedId(null);
    return () => { drafts.set(activeConversationId, latestDraftRef.current); };
  }, [activeConversationId]);

  const startReply = (message) => {
    setReplyTo({
      id: message.id,
      body: message.body,
      sender_name: message.sender.name,
    });
    setPickedId(null);
    draftRef.current?.focus();
  };

  const showMessage = (messageId) => {
    const bubble = document.getElementById(`message-${messageId}`);
    if (!bubble) return;
    stickToEndRef.current = false;
    const body = bodyRef.current;
    const offset = bubble.getBoundingClientRect().top - body.getBoundingClientRect().top;
    body.scrollTo({ top: body.scrollTop + offset - (body.clientHeight - bubble.offsetHeight) / 2, behavior: 'smooth' });
    bubble.animate?.([{ filter: 'brightness(.82)' }, { filter: 'brightness(.82)', offset: 0.6 }, { filter: 'none' }], 1400);
  };

  const startConversation = async (contact) => {
    if (!user) {
      setShowAuth(true);
      return;
    }
    setStartingId(contact.id);
    try {
      const response = await fetch(`${BACKEND}/api/messages/conversations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ userId: contact.id }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'conversation failed');
      setConversations((current) => upsertConversation(current, data.conversation));
      startedIdRef.current = data.conversation.id;
      setActiveConversationId(data.conversation.id);
      setQuery('');
      setError('');
    } catch {
      setError(t('messages.startError'));
    } finally {
      setStartingId(null);
    }
  };

  const handleDraftImages = async (fileList) => {
    const images = await prepareForumImages(fileList, 4 - draftImages.length);
    if (!images.length) return;

    setDraftImages((current) => [...current, ...images].slice(0, 4));
  };
  const draftDropTarget = useImageDropTarget({ count: draftImages.length, onFiles: handleDraftImages });

  const removeDraftImage = (imageId) => {
    setDraftImages((current) => current.filter((image) => image.id !== imageId));
  };

  const sendMessage = async () => {
    const body = draft.trim();
    if ((!body && draftImages.length === 0) || !activeConversationId || sending) return;

    const conversationId = activeConversationId;
    setSending(true);
    try {
      const response = await fetch(`${BACKEND}/api/messages/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ body, images: draftImages, replyTo: replyTo?.id }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'message failed');
      const stillOpen = activeIdRef.current === conversationId;
      if (stillOpen) {
        stickToEndRef.current = true;
        setMessages((current) => (
          current.some((item) => item.id === data.message.id) ? current : [...current, data.message]
        ));
      }
      if (data.conversation) {
        setConversations((current) => upsertConversation(current, data.conversation));
      }
      if (stillOpen) {
        setDraft('');
        setDraftImages([]);
        setReplyTo(null);
      } else {
        draftsRef.current.delete(conversationId);
      }
      setError('');
    } catch {
      setError(t('messages.sendError'));
    } finally {
      setSending(false);
    }
  };

  const submitMessage = (event) => {
    event.preventDefault();
    sendMessage();
  };

  const handleDraftKeyDown = (event) => {
    if (event.key === 'Escape' && replyTo) {
      event.preventDefault();
      setReplyTo(null);
      return;
    }
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  return (
    <Layout
      theme={theme}
      onThemeToggle={onThemeToggle}
      onCompose={() => navigate('/forum')}
      showSearch={false}
    >
      <main className={`messages-shell ${user ? 'is-chat' : ''} ${hasThread ? 'has-thread' : ''}`}>
        {!user ? (
          <section className="messages-login">
            <div className="messages-login-icon">
              <Icon name="message" size={30} />
            </div>
            <h1>{t('messages.loginTitle')}</h1>
            <p>{t('messages.loginText')}</p>
            <button className="primary-button" type="button" onClick={() => setShowAuth(true)}>
              {t('messages.loginAction')}
            </button>
          </section>
        ) : (
          <>
            <aside className="messages-sidebar">
              <div className="messages-sidebar-head">
                <h1>{t('messages.title')}</h1>
              </div>

              <label className="messages-search">
                <Icon name="search" size={16} />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t('messages.searchUsers')}
                  type="search"
                />
              </label>

              {(!search || shownConversations.length > 0) && <section className="messages-panel">
                <div className="messages-panel-title">
                  <strong>{t('messages.conversations')}</strong>
                  <span>{shownConversations.length}</span>
                </div>
                {loading ? (
                  <div className="messages-small-empty">{t('common.loading')}</div>
                ) : shownConversations.length === 0 ? (
                  <div className="messages-small-empty">{t('messages.noConversations')}</div>
                ) : (
                  <div className="messages-list">
                    {shownConversations.map((conversation) => (
                      <button
                        className={`message-person ${conversation.id === activeConversationId ? 'is-active' : ''} ${conversation.unread_count > 0 ? 'is-unread' : ''} ${conversation.otherUser.online ? 'is-online' : ''}`}
                        key={conversation.id}
                        onClick={() => { setActiveConversationId(conversation.id); setQuery(''); }}
                        type="button"
                      >
                        <Avatar
                          image={conversation.otherUser.avatar_url}
                          initials={conversation.otherUser.initials}
                          name={conversation.otherUser.name}
                          online={conversation.otherUser.online}
                        />
                        <span className="message-person-main">
                          <strong>
                            <span className="message-person-name">{conversation.otherUser.name}</span>
                          </strong>
                          {lastMessagePreview(conversation)}
                        </span>
                        <span className="message-person-meta">
                          <time>
                            {conversation.lastMessage?.is_mine && <Ticks readAt={conversation.lastMessage.read_at} />}
                            {formatListTime(conversation.lastMessage?.created_at || conversation.updated_at)}
                          </time>
                          {conversation.unread_count > 0 && <b>{conversation.unread_count}</b>}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </section>}

              {shownContacts && (shownContacts.length > 0 || shownConversations.length === 0) && <section className="messages-panel">
                <div className="messages-panel-title">
                  <strong>{t('messages.people')}</strong>
                  <span>{shownContacts.length}</span>
                </div>
                {shownContacts.length === 0 ? (
                  <div className="messages-small-empty">{t('messages.noUsers')}</div>
                ) : (
                  <div className="messages-list">
                    {shownContacts.map((contact) => (
                      <button
                        className={`message-person ${contact.online ? 'is-online' : ''}`}
                        disabled={startingId === contact.id}
                        key={contact.id}
                        onClick={() => startConversation(contact)}
                        type="button"
                      >
                        <Avatar image={contact.avatar_url} initials={contact.initials} name={contact.name} online={contact.online} />
                        <span className="message-person-main">
                          <strong>
                            <span className="message-person-name">{contact.name}</span>
                          </strong>
                          <span>@{contact.username} · {contact.role}</span>
                        </span>
                        <em>{t('messages.startChat')}</em>
                      </button>
                    ))}
                  </div>
                )}
              </section>}
            </aside>

            <section
              className={`messages-thread ${draftDropTarget.isDragging ? 'is-dragging' : ''}`}
              {...(activeConversation ? draftDropTarget.dropTargetProps : {})}
            >
              {activeConversation ? (
                <>
                  <header className="messages-thread-head">
                    <button aria-label={t('messages.back')} className="messages-back" onClick={() => setActiveConversationId(null)} type="button">
                      <Icon name="back" size={24} />
                    </button>
                    <Avatar
                      image={activeConversation.otherUser.avatar_url}
                      initials={activeConversation.otherUser.initials}
                      name={activeConversation.otherUser.name}
                      online={activeConversation.otherUser.online}
                    />
                    <div>
                      <h2>{activeConversation.otherUser.name}</h2>
                      <span className="messages-thread-subtitle">
                        {activeConversation.otherUser.online && <b>{t('messages.online')}</b>}
                        @{activeConversation.otherUser.username} · {activeConversation.otherUser.role}
                      </span>
                    </div>
                  </header>

                  {error && <div className="messages-error">{error}</div>}

                  <div
                    className="messages-body"
                    onLoadCapture={scrollToEnd}
                    onScroll={(event) => {
                      const { scrollHeight, scrollTop, clientHeight } = event.currentTarget;
                      // A change of height is not the reader scrolling.
                      if (clientHeight !== bodyHeightRef.current) return;
                      stickToEndRef.current = scrollHeight - scrollTop - clientHeight < 60;
                    }}
                    ref={bodyRef}
                  >
                    {messagesLoading && messages.length === 0 ? (
                      <div className="messages-empty">{t('common.loading')}</div>
                    ) : messages.length === 0 ? (
                      <div className="messages-empty">
                        <Icon name="message" size={28} />
                        <strong>{t('messages.emptyThread')}</strong>
                        <span>{t('messages.emptyThreadText')}</span>
                      </div>
                    ) : (
                      messages.map((message, index) => {
                        const day = dayLabel(message.created_at, language, t);
                        const newDay = day !== dayLabel(messages[index - 1]?.created_at, language, t);
                        return (
                          <Fragment key={message.id}>
                            {newDay && <span className="messages-day">{day}</span>}
                            <article
                              className={`chat-bubble ${message.is_mine ? 'is-mine' : 'is-theirs'} ${pickedId === message.id ? 'is-picked' : ''}`}
                              id={`message-${message.id}`}
                              onClick={() => setPickedId((current) => (current === message.id ? null : message.id))}
                              onDoubleClick={(event) => {
                                if (event.target.closest('a, button')) return;
                                window.getSelection()?.removeAllRanges();
                                startReply(message);
                              }}
                              {...swipeToReply(() => startReply(message))}
                            >
                              {message.reply_to && (
                                <button
                                  className="chat-quote"
                                  onClick={(event) => { event.stopPropagation(); showMessage(message.reply_to.id); }}
                                  type="button"
                                >
                                  <ReplySnippet reply={message.reply_to} />
                                </button>
                              )}
                              {message.body && (
                                <RichText className="chat-bubble-text" text={message.body} />
                              )}
                              <AttachmentGallery images={message.images || []} />
                              <span className="chat-meta">
                                <time>{formatTime(message.created_at)}</time>
                                {message.is_mine && <Ticks readAt={message.read_at} />}
                              </span>
                              <button
                                aria-label={t('messages.reply')}
                                className="chat-reply"
                                onClick={(event) => { event.stopPropagation(); startReply(message); }}
                                title={t('messages.reply')}
                                type="button"
                              >
                                <Icon name="reply" size={18} />
                              </button>
                            </article>
                          </Fragment>
                        );
                      })
                    )}
                  </div>

                  <form className="messages-composer" onSubmit={submitMessage}>
                    {replyTo && (
                      <div className="messages-reply">
                        <Icon name="reply" size={22} />
                        <div className="chat-quote"><ReplySnippet reply={replyTo} /></div>
                        <button aria-label={t('messages.cancelReply')} className="messages-tool" onClick={() => setReplyTo(null)} title={t('messages.cancelReply')} type="button">
                          <Icon name="x" size={20} />
                        </button>
                      </div>
                    )}
                    {draftImages.length > 0 && (
                      <div className="messages-composer-images">
                        {draftImages.map((image) => (
                          <figure key={image.id}>
                            <img alt={image.name} src={image.src} />
                            <button
                              aria-label={t('composer.removeImage', { name: image.name })}
                              onClick={() => removeDraftImage(image.id)}
                              type="button"
                            >
                              <Icon name="x" size={14} />
                            </button>
                          </figure>
                        ))}
                      </div>
                    )}
                    <div className="messages-composer-row">
                      <input
                        accept="image/*"
                        hidden
                        multiple
                        onChange={(event) => { draftDropTarget.addFiles(event.target.files); event.target.value = ''; }}
                        ref={fileRef}
                        type="file"
                      />
                      <button
                        aria-label={t('messages.addPhoto')}
                        className="messages-tool"
                        disabled={draftDropTarget.disabled}
                        onClick={() => fileRef.current?.click()}
                        title={t('messages.addPhoto')}
                        type="button"
                      >
                        <Icon name="image" size={22} />
                      </button>
                      <button
                        aria-expanded={toolsOpen}
                        aria-label={t('messages.formula')}
                        className="messages-tool"
                        onClick={() => {
                          // A phone has no room for two keyboards.
                          if (!toolsOpen && window.matchMedia('(pointer: coarse)').matches) draftRef.current?.blur();
                          setToolsOpen(!toolsOpen);
                        }}
                        title={t('messages.formula')}
                        type="button"
                      >
                        <Icon name="formula" size={22} />
                      </button>
                      <textarea
                        aria-label={t('messages.messagePlaceholder')}
                        ref={draftRef}
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        onKeyDown={handleDraftKeyDown}
                        placeholder={t('messages.messagePlaceholder')}
                        rows={1}
                      />
                      <button
                        aria-label={sending ? t('messages.sending') : t('messages.sendMessage')}
                        className="messages-send"
                        disabled={(!draft.trim() && draftImages.length === 0) || sending}
                        onMouseDown={(event) => event.preventDefault()}
                        title={t('messages.sendMessage')}
                        type="submit"
                      >
                        <Icon name="send" size={20} />
                      </button>
                    </div>
                    {toolsOpen && (
                      <AnswerEditorTools
                        className="messages-editor-tools"
                        onChange={setDraft}
                        standalone
                        textareaRef={draftRef}
                        value={draft}
                      />
                    )}
                  </form>
                </>
              ) : (
                <div className="messages-empty messages-empty--full">
                  <Icon name="users" size={30} />
                  <strong>{t('messages.selectConversation')}</strong>
                  <span>{t('messages.selectConversationText')}</span>
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </Layout>
  );
}
