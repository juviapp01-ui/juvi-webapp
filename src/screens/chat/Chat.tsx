import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { sheet, cx } from '@/lib/rn';
import { Icon, Pressable, Text, View } from '@/components/ui';
import { Card, QueryState, kit } from '@/components/ui/kit';
import { BackHeader } from '@/components/ui';
import { bookingsApi, chatApi, reportsApi } from '@/api';
import type { ReportReason } from '@/api/reports';
import { useBookings } from '@/hooks';
import { useBlockUser } from '@/hooks/useBlocks';
import { useAuthStore } from '@/store/authStore';
import { useChatSocket } from '@/hooks/useChatSocket';
import { useUIStore } from '@/store/uiStore';
import { CHAT_ELIGIBLE_BOOKING_STATUSES } from '@/constants/bookingStatus';
import { getErrorMessage } from '@/utils/errors';
import { formatIstDateTime, istDayjs } from '@/utils/ist';
import type { Booking } from '@/types';

// Ports of the app's ChatList and ChatRoom. Every booking has its own thread:
// with the JUVI team while direct chat is off (the relay), or with the other
// person once it's switched on (the server says which, in history.chat). Live messages come over the same socket as the app; history
// is re-polled every 5 s as a safety net, also like the app.

export function ChatListScreen({ perspective = 'customer' }: { perspective?: 'customer' | 'artist' }) {
  const navigate = useNavigate();
  const { data, isLoading, error, refetch } = useBookings(perspective);
  const threads = ((data?.items ?? []) as Booking[]).filter((b) => CHAT_ELIGIBLE_BOOKING_STATUSES.includes(b.status));
  const base = perspective === 'artist' ? '/partner/chat' : '/chat';

  return (
    <View style={kit.safe}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>Messages</Text>
        <Text style={styles.sub}>Our team coordinates every booking with you here.</Text>
      </View>
      <View style={kit.content}>
        <QueryState
          isLoading={isLoading}
          error={error}
          errorTitle="Could not load conversations"
          errorMessage={getErrorMessage(error)}
          onRetry={() => refetch()}
          empty={threads.length === 0}
          emptyTitle="No active conversations"
          emptyMessage="Once a booking is confirmed, you can message the JUVI team about it here."
          emptyIcon="chatbubbles-outline"
        >
          <Card style={{ padding: 0 }}>
            {threads.map((b, i) => (
              <Pressable key={b.id} onPress={() => navigate(`${base}/${b.id}`)} style={cx(styles.thread, i === threads.length - 1 && { borderBottomWidth: 0 })}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>J</Text>
                </View>
                <View style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                  <Text style={styles.threadTitle} numberOfLines={1}>JUVI · {perspective === 'artist' ? b.customerName || 'Client' : b.artistName}</Text>
                  <Text style={styles.sub} numberOfLines={1}>{b.serviceTitle} · {formatIstDateTime(b.scheduledAt)}</Text>
                </View>
                <Icon name="chevron-forward" size={16} color="#d7c1c3" />
              </Pressable>
            ))}
          </Card>
        </QueryState>
      </View>
    </View>
  );
}

const firstWord = (name?: string | null) => (name ?? '').trim().split(/\s+/)[0] || null;
const MAX_LENGTH = 1000;
const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: 'HARASSMENT', label: 'Harassment or abuse' },
  { value: 'SPAM', label: 'Spam or asking to pay outside JUVI' },
  { value: 'INAPPROPRIATE', label: 'Inappropriate' },
  { value: 'OTHER', label: 'Something else' },
];

// Report a person (or one of their messages) and/or block them. The website
// has no separate report screen, so this is a small dialog over the chat.
function ReportDialog({
  userId,
  messageId,
  name,
  onClose,
}: {
  userId: string | null;
  messageId: string | null;
  name: string;
  onClose: () => void;
}) {
  const showToast = useUIStore((s) => s.showToast);
  const [reason, setReason] = useState<ReportReason | ''>('');
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!reason) return;
    setBusy(true);
    try {
      await reportsApi.create({
        reportedUserId: messageId ? undefined : userId ?? undefined,
        messageId: messageId ?? undefined,
        reason,
        details: details.trim() || undefined,
      });
      showToast('Thanks — the JUVI team will look at this', 'success');
      onClose();
    } catch (e) {
      showToast(getErrorMessage(e, 'Could not send the report'), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Report" style={dialog.backdrop} onClick={onClose}>
      <div style={dialog.box} onClick={(e) => e.stopPropagation()}>
        <Text style={styles.threadTitle}>{messageId ? 'Report this message' : `Report ${name}`}</Text>
        <Text style={{ ...styles.sub, marginTop: 4 }}>The JUVI team reads every report. {name} isn&apos;t told who reported.</Text>
        <div style={{ display: 'grid', gap: 8, marginTop: 12 }}>
          {REPORT_REASONS.map((r) => (
            <label key={r.value} style={dialog.option}>
              <input type="radio" name="reason" value={r.value} checked={reason === r.value} onChange={() => setReason(r.value)} />
              <span>{r.label}</span>
            </label>
          ))}
        </div>
        <textarea
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Anything else we should know (optional)"
          rows={3}
          maxLength={500}
          style={dialog.textarea}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
          <button type="button" onClick={onClose} style={dialog.ghost}>Cancel</button>
          <button type="button" onClick={submit} disabled={!reason || busy} style={{ ...dialog.primary, opacity: !reason || busy ? 0.5 : 1 }}>
            {busy ? 'Sending…' : 'Send report'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ChatRoomScreen() {
  const navigate = useNavigate();
  const { bookingId = '' } = useParams();
  const qc = useQueryClient();
  const showToast = useUIStore((s) => s.showToast);
  const me = useAuthStore((s) => s.user?.id);
  const blockUser = useBlockUser();
  const [text, setText] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [reporting, setReporting] = useState<{ messageId: string | null } | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const lastSent = useRef('');
  const lastReadId = useRef<string | null>(null);
  const { messages, setMessages, send, isConnected, errorEvent } = useChatSocket(bookingId);

  const { data: booking } = useQuery({ queryKey: ['booking', bookingId], queryFn: () => bookingsApi.getById(bookingId).then((r) => r.data), enabled: !!bookingId });
  const { data: history, isLoading, error } = useQuery({
    queryKey: ['chat', bookingId, 'history'],
    queryFn: () => chatApi.history(bookingId).then((r) => r.data),
    retry: false,
    refetchInterval: 5000,
  });

  // Direct chat: the server says who we're talking to and whether sending is
  // open. A server without direct chat sends no meta: relay, as before.
  const meta = history?.chat;
  const direct = meta?.mode === 'DIRECT';
  const canSend = !direct || meta?.canSend !== false;
  const iAmCustomer = booking ? booking.customerId === me : false;
  const peerUserId = booking ? (iAmCustomer ? booking.artistUserId ?? null : booking.customerId) : null;
  const bookingPeerName = booking ? (iAmCustomer ? booking.artistName : booking.customerName) : null;
  const shownName = direct ? meta?.peerName ?? firstWord(bookingPeerName) ?? 'Chat' : 'JUVI';

  // Merge history into the live list, de-duplicated by id, oldest first.
  useEffect(() => {
    if (!history?.messages?.length) return;
    setMessages((prev) => {
      const byId = new Map([...history.messages, ...prev].map((m) => [m.id, m]));
      return Array.from(byId.values()).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    });
  }, [history, setMessages]);

  useEffect(() => {
    chatApi.markRead(bookingId).catch(() => {});
    return () => {
      qc.invalidateQueries({ queryKey: ['bookings'] });
    };
  }, [bookingId, qc]);

  // Messages arriving while the page is open count as read too.
  useEffect(() => {
    const last = messages[messages.length - 1];
    if (!last || last.id === lastReadId.current) return;
    lastReadId.current = last.id;
    if (last.fromStaff && !last.notice) chatApi.markRead(bookingId).catch(() => {});
  }, [messages, bookingId]);

  // A refused send: say why, give the text back, refresh the meta.
  useEffect(() => {
    if (!errorEvent) return;
    showToast(errorEvent.message, 'error');
    if (lastSent.current) {
      const t = lastSent.current;
      setText((prev) => prev || t);
    }
    qc.invalidateQueries({ queryKey: ['chat', bookingId, 'history'] });
  }, [errorEvent, showToast, qc, bookingId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length]);

  const onSend = () => {
    const t = text.trim();
    if (!t || !canSend) return;
    lastSent.current = t;
    send(t);
    setText('');
  };

  const onBlock = () => {
    setMenuOpen(false);
    if (!peerUserId) return;
    const who = firstWord(bookingPeerName) ?? 'this person';
    if (!window.confirm(`Block ${who}? You won't be able to message each other, and you won't see their content anymore.`)) return;
    blockUser.mutate(peerUserId, {
      onSuccess: () => {
        showToast(`${who} blocked`, 'success');
        qc.invalidateQueries({ queryKey: ['chat', bookingId, 'history'] });
      },
      onError: (e) => showToast(getErrorMessage(e, 'Could not block'), 'error'),
    });
  };

  const menu = peerUserId ? (
    <div style={{ position: 'relative' }}>
      <Pressable onPress={() => setMenuOpen((o) => !o)} style={{ padding: 6 }} ariaLabel="More options">
        <Icon name="ellipsis-vertical" size={20} color="#1e1b18" />
      </Pressable>
      {menuOpen && (
        <div role="menu" style={dialog.menu}>
          <button type="button" role="menuitem" style={dialog.menuItem} onClick={() => { setMenuOpen(false); setReporting({ messageId: null }); }}>
            Report {direct ? firstWord(bookingPeerName) ?? 'this person' : 'contact'}
          </button>
          <button type="button" role="menuitem" style={{ ...dialog.menuItem, color: '#ba1a1a' }} onClick={onBlock}>
            Block {direct ? firstWord(bookingPeerName) ?? 'this person' : 'contact'}
          </button>
        </div>
      )}
    </div>
  ) : undefined;

  return (
    <View style={{ ...kit.safe, height: '100dvh', minHeight: 0 }}>
      <BackHeader title={shownName} onBack={() => navigate(-1)} right={menu} />
      {booking && (
        <Text style={{ ...styles.sub, textAlign: 'center', padding: '0 20px 8px' }}>
          {booking.serviceTitle} · {formatIstDateTime(booking.scheduledAt)}
        </Text>
      )}
      <div style={{ flex: 1, overflowY: 'auto', padding: '8px 16px 16px' }} aria-live="polite">
        <Text style={styles.banner}>
          {direct
            ? `You're chatting with ${shownName}. For your safety, phone numbers, emails, links and social media IDs can't be shared here. Keep bookings and payments in JUVI. Use "Report" under a message if something's wrong.`
            : "You're messaging the JUVI team, who pass things on and get back to you."}
        </Text>
        <QueryState isLoading={isLoading && messages.length === 0} skeleton={2} error={error && messages.length === 0 ? error : null} errorTitle="Could not load message history" errorMessage={getErrorMessage(error)}>
          {messages.length === 0 && <Text style={{ ...styles.sub, textAlign: 'center', marginTop: 24 }}>No messages yet. Say hello!</Text>}
          {messages.map((m) => {
            // Mine: written by me. fromStaff stays false only on my own words,
            // so it covers the moment before the user id has loaded.
            const mine = !m.fromStaff && (!me || !m.senderId || m.senderId === me);
            // The automatic "not sent" note (older servers don't send notice).
            const notice = Boolean(m.notice || (m.fromStaff && !m.fromPeerId && me && m.senderId === me));
            if (notice) {
              return (
                <View key={m.id} style={styles.noticeRow}>
                  <Icon name="shield-checkmark-outline" size={14} color="#884952" />
                  <Text style={styles.noticeText}>{m.content}</Text>
                </View>
              );
            }
            const fromPeer = direct && Boolean(m.fromPeerId);
            return (
              <View key={m.id} style={cx(styles.bubbleRow, mine && { alignItems: 'flex-end' })}>
                <View style={cx(styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs, m.blocked && { opacity: 0.55 })}>
                  <Text style={cx(styles.bubbleText, mine && { color: '#FFFFFF' })}>{m.content}</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                  <Text style={styles.time}>{istDayjs(m.createdAt).format('h:mm A')}</Text>
                  {mine && m.blocked && <Text style={styles.notSent}>Not sent</Text>}
                  {fromPeer && (
                    <button type="button" onClick={() => setReporting({ messageId: m.id })} style={dialog.link}>
                      Report
                    </button>
                  )}
                </View>
              </View>
            );
          })}
        </QueryState>
        <div ref={endRef} />
      </div>
      {!canSend ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 16, borderTop: '1px solid rgba(215, 193, 195, 0.3)', background: '#f7f1ee' }}>
          <Icon name="lock-closed-outline" size={14} color="#857374" />
          <Text style={styles.sub}>{meta?.reason ?? 'This chat is closed.'}</Text>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSend();
          }}
          style={{ display: 'flex', gap: 8, padding: 12, borderTop: '1px solid rgba(215, 193, 195, 0.3)', background: '#fff8f5' }}
        >
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={isConnected ? 'Type a message…' : 'Connecting…'}
            aria-label="Message"
            maxLength={direct ? MAX_LENGTH : 2000}
            style={{ flex: 1, minWidth: 0, border: '1px solid #e8dcd8', borderRadius: 999, padding: '12px 16px', fontFamily: 'Hanken Grotesk, sans-serif', fontSize: 15, background: '#FFFFFF', outline: 'none' }}
          />
          <button type="submit" disabled={!text.trim()} aria-label="Send" style={{ width: 46, height: 46, borderRadius: 23, border: 0, background: text.trim() ? '#884952' : '#d7c1c3', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: text.trim() ? 'pointer' : 'default' }}>
            <Icon name="send" size={18} color="#FFFFFF" />
          </button>
        </form>
      )}
      {reporting && (
        <ReportDialog
          userId={peerUserId}
          messageId={reporting.messageId}
          name={direct ? shownName : firstWord(bookingPeerName) ?? 'this person'}
          onClose={() => setReporting(null)}
        />
      )}
    </View>
  );
}

const dialog: Record<string, React.CSSProperties> = {
  backdrop: { position: 'fixed', inset: 0, background: 'rgba(30, 27, 24, 0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 50 },
  box: { width: '100%', maxWidth: 420, background: '#FFFFFF', borderRadius: 16, padding: 20, boxShadow: '0 20px 40px rgba(0,0,0,0.15)' },
  option: { display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'Hanken Grotesk, sans-serif', fontSize: 14, color: '#1e1b18', cursor: 'pointer' },
  textarea: { width: '100%', marginTop: 12, border: '1px solid #e8dcd8', borderRadius: 12, padding: 10, fontFamily: 'Hanken Grotesk, sans-serif', fontSize: 14, resize: 'none', boxSizing: 'border-box' },
  ghost: { border: '1px solid #e8dcd8', background: '#FFFFFF', borderRadius: 999, padding: '10px 16px', fontFamily: 'Hanken Grotesk, sans-serif', fontSize: 14, cursor: 'pointer' },
  primary: { border: 0, background: '#884952', color: '#FFFFFF', borderRadius: 999, padding: '10px 16px', fontFamily: 'Hanken Grotesk, sans-serif', fontSize: 14, cursor: 'pointer' },
  menu: { position: 'absolute', right: 0, top: '100%', background: '#FFFFFF', border: '1px solid #efe6e2', borderRadius: 12, boxShadow: '0 10px 24px rgba(0,0,0,0.12)', minWidth: 180, zIndex: 40, overflow: 'hidden' },
  menuItem: { display: 'block', width: '100%', textAlign: 'left', border: 0, background: '#FFFFFF', padding: '12px 14px', fontFamily: 'Hanken Grotesk, sans-serif', fontSize: 14, color: '#1e1b18', cursor: 'pointer' },
  link: { border: 0, background: 'transparent', padding: 0, fontFamily: 'Hanken Grotesk, sans-serif', fontSize: 10.5, color: '#857374', textDecoration: 'underline', cursor: 'pointer' },
};

const styles = sheet({
  tabHeader: { padding: '20px 20px 4px', gap: 4 },
  tabTitle: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 28, color: '#1e1b18' },
  sub: { fontFamily: 'HankenGrotesk_400Regular', fontSize: 13, color: '#857374' },
  thread: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderBottomWidth: 1, borderBottomColor: '#f3ece8', width: '100%' },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#884952', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 18, color: '#FFFFFF' },
  threadTitle: { fontFamily: 'HankenGrotesk_600SemiBold', fontSize: 15, color: '#1e1b18' },
  banner: { fontFamily: 'HankenGrotesk_400Regular', fontSize: 12.5, color: '#857374', textAlign: 'center', backgroundColor: '#fbf2ed', borderRadius: 12, padding: 10, marginBottom: 12 },
  bubbleRow: { alignItems: 'flex-start', marginBottom: 10 },
  bubble: { maxWidth: '78%', borderRadius: 18, paddingVertical: 10, paddingHorizontal: 14 },
  bubbleMine: { backgroundColor: '#884952', borderBottomRightRadius: 4 },
  bubbleTheirs: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#efe6e2', borderBottomLeftRadius: 4 },
  bubbleText: { fontFamily: 'HankenGrotesk_400Regular', fontSize: 14.5, color: '#1e1b18', lineHeight: 20, whiteSpace: 'pre-wrap', wordBreak: 'break-word' },
  time: { fontFamily: 'Inter_400Regular', fontSize: 10.5, color: '#A8A29E', marginTop: 3 },
  notSent: { fontFamily: 'HankenGrotesk_600SemiBold', fontSize: 10.5, color: '#ba1a1a', marginTop: 3 },
  noticeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, alignSelf: 'center', maxWidth: '92%', backgroundColor: '#fbf2ed', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(136, 73, 82, 0.2)', padding: 10, marginBottom: 10 },
  noticeText: { fontFamily: 'HankenGrotesk_500Medium', fontSize: 12.5, lineHeight: 18, color: '#5c3a40', flex: 1 },
});
