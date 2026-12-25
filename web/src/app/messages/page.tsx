'use client';

import { useEffect, useRef, useState } from 'react';
import { Send, ShieldAlert, Lock, MessagesSquare, ArrowLeft } from 'lucide-react';
import { DashboardShell, useUser } from '@/components/DashboardShell';
import { apiFetch } from '@/lib/api';
import { Avatar, EmptyState, Spinner, errMsg, useFlash } from '@/components/ui';
import { firstName, fmtDay, fmtTime, relative } from '@/lib/format';

interface Conversation {
  id: string;
  updatedAt: string;
  parent: { fullName: string };
  tutor: { user: { fullName: string } } | null;
  student: { firstName: string } | null;
  messages: { body: string; maskedBody: string; createdAt: string; senderId: string }[];
}

interface ChatMessage {
  id: string;
  body: string;
  flagged: boolean;
  createdAt: string;
  sender: { id: string; fullName: string; role: string };
}

function Chat() {
  const user = useUser()!;
  const { flash, flashNode } = useFlash();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [mobileThread, setMobileThread] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    apiFetch<{ conversations: Conversation[] }>('/messaging/conversations')
      .then((r) => {
        setConversations(r.conversations);
        if (r.conversations[0]) setActiveId(r.conversations[0].id);
      })
      .catch((e) => flash(errMsg(e), 'error'))
      .finally(() => setLoading(false));
  }, [flash]);

  useEffect(() => {
    if (!activeId) return;
    let alive = true;
    const load = () =>
      apiFetch<{ messages: ChatMessage[] }>(`/messaging/conversations/${activeId}/messages`)
        .then((r) => alive && setMessages(r.messages))
        .catch(() => {});
    load();
    const t = setInterval(load, 8000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [activeId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length]);

  function title(c: Conversation) {
    if (user.role === 'parent') return c.tutor ? firstName(c.tutor.user.fullName) : 'Sauce Acad team';
    if (user.role === 'tutor') return `${c.student?.firstName ?? ''}’s family`;
    return `${c.parent.fullName} ↔ ${c.tutor ? firstName(c.tutor.user.fullName) : 'Team'}`;
  }
  function subtitle(c: Conversation) {
    if (user.role === 'parent') return c.student ? `${c.student.firstName}’s tutor` : 'Support';
    if (user.role === 'tutor') return c.parent.fullName.split(' ')[0];
    return c.student ? `About ${c.student.firstName}` : 'Support';
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!activeId || !draft.trim()) return;
    setSending(true);
    try {
      const res = await apiFetch<{ message: ChatMessage }>(`/messaging/conversations/${activeId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ body: draft.trim() }),
      });
      setMessages((prev) => [...prev, res.message]);
      setDraft('');
      if (res.message.flagged) flash('Contact details were hidden to keep everyone safe.', 'error');
    } catch (err) {
      flash(errMsg(err), 'error');
    } finally {
      setSending(false);
    }
  }

  const active = conversations.find((c) => c.id === activeId);

  return (
    <div className="flex h-[calc(100vh-64px)] flex-col lg:h-screen">
      {flashNode}
      <div className="flex min-h-0 flex-1">
        {/* List */}
        <aside className={`w-full shrink-0 flex-col border-r border-line bg-white md:flex md:w-[320px] ${mobileThread ? 'hidden' : 'flex'}`}>
          <div className="border-b border-line px-6 pb-5 pt-8">
            <p className="eyebrow">Inbox</p>
            <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">Messages</h1>
          </div>
          <div className="flex-1 overflow-y-auto p-3">
            {loading ? (
              <div className="flex justify-center py-10 text-ink-300">
                <Spinner className="h-5 w-5" />
              </div>
            ) : conversations.length === 0 ? (
              <p className="px-3 py-8 text-center text-sm text-ink-400">No conversations yet. One opens automatically when a tutor is matched.</p>
            ) : (
              conversations.map((c) => {
                const last = c.messages[0];
                const on = c.id === activeId;
                return (
                  <button
                    key={c.id}
                    onClick={() => {
                      setActiveId(c.id);
                      setMobileThread(true);
                    }}
                    className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors ${on ? 'bg-ink-900 text-white' : 'hover:bg-paper-200/60'}`}
                  >
                    <Avatar name={title(c)} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="truncate text-sm font-semibold">{title(c)}</p>
                        <span className={`shrink-0 text-[10px] ${on ? 'text-white/50' : 'text-ink-300'}`}>{relative(last?.createdAt || c.updatedAt)}</span>
                      </div>
                      <p className={`truncate text-xs ${on ? 'text-white/60' : 'text-ink-400'}`}>{last ? (user.role === 'admin' ? last.body : last.maskedBody) : subtitle(c)}</p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Thread */}
        <section className={`min-w-0 flex-1 flex-col md:flex ${mobileThread ? 'flex' : 'hidden'}`}>
          {!active ? (
            <div className="flex flex-1 items-center justify-center p-8">
              <EmptyState icon={MessagesSquare} title="Pick a conversation">
                Messages between families and tutors stay on Sauce Acad, with contact details automatically masked.
              </EmptyState>
            </div>
          ) : (
            <>
              <header className="flex items-center gap-3 border-b border-line bg-paper/90 px-5 py-4 backdrop-blur sm:px-8">
                <button onClick={() => setMobileThread(false)} className="rounded-full p-1.5 hover:bg-ink-900/5 md:hidden" aria-label="Back">
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <Avatar name={title(active)} />
                <div className="flex-1">
                  <p className="font-semibold">{title(active)}</p>
                  <p className="text-xs text-ink-400">{subtitle(active)}</p>
                </div>
                <span className="chip hidden bg-sage-50 text-sage-600 sm:inline-flex">
                  <Lock className="h-3 w-3" /> Monitored &amp; masked
                </span>
              </header>

              <div className="graph-paper flex-1 overflow-y-auto px-5 py-6 sm:px-8">
                {messages.length === 0 ? (
                  <p className="py-16 text-center text-sm text-ink-400">Say hello 👋</p>
                ) : (
                  <div className="mx-auto max-w-3xl space-y-3">
                    {messages.map((m, i) => {
                      const mine = m.sender.id === user.id;
                      const prev = messages[i - 1];
                      const newDay = !prev || new Date(prev.createdAt).toDateString() !== new Date(m.createdAt).toDateString();
                      return (
                        <div key={m.id}>
                          {newDay && <p className="my-5 text-center font-mono text-[11px] text-ink-300">{fmtDay(m.createdAt)}</p>}
                          <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[78%] rounded-3xl px-4 py-3 shadow-soft ${mine ? 'rounded-br-lg bg-ink-900 text-white' : 'rounded-bl-lg border border-line bg-white'}`}>
                              {!mine && <p className="mb-0.5 text-[11px] font-semibold text-sauce-600">{firstName(m.sender.fullName)} · {m.sender.role}</p>}
                              <p className="whitespace-pre-wrap text-[15px] leading-6">{m.body}</p>
                              <div className={`mt-1 flex items-center justify-end gap-1.5 text-[10px] ${mine ? 'text-white/40' : 'text-ink-300'}`}>
                                {m.flagged && (
                                  <span className="inline-flex items-center gap-0.5 text-saffron-500">
                                    <ShieldAlert className="h-3 w-3" /> masked
                                  </span>
                                )}
                                {fmtTime(m.createdAt)}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={endRef} />
                  </div>
                )}
              </div>

              <form onSubmit={send} className="border-t border-line bg-white px-4 py-4 sm:px-8">
                <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-3xl border border-line bg-paper-50 p-1.5 pl-4 focus-within:border-ink-900">
                  <textarea
                    rows={1}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        send(e);
                      }
                    }}
                    placeholder="Write a message…"
                    className="max-h-32 flex-1 resize-none bg-transparent py-2 text-[15px] focus:outline-none"
                  />
                  <button type="submit" disabled={sending || !draft.trim()} className="btn btn-sauce h-10 w-10 !p-0" aria-label="Send">
                    {sending ? <Spinner /> : <Send className="h-4 w-4" />}
                  </button>
                </div>
                <p className="mx-auto mt-2 max-w-3xl text-[11px] text-ink-300">Phone numbers and emails are hidden automatically. Enter to send · Shift+Enter for a new line.</p>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <DashboardShell expectedRole="any" title="Messages" bare>
      <Chat />
    </DashboardShell>
  );
}
