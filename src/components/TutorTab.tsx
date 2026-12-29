import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  History,
  Pencil,
  Plus,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { SGK_ITEMS, TUTOR_CONTEXT, type SgkItem } from '../data/lessonData';
import { convertPlainMathToLatex } from '../lib/tex';
import { RichText } from './RichText';

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: number;
};

type Conversation = {
  id: string;
  title: string;
  dateKey: string;
  updatedAt: number;
  messages: ChatMessage[];
};

const STORAGE_KEY = 'conic10_tutor_conversations_v1';

const MATH_SYMBOLS: { label: string; insert: string; cursorBack?: number }[] = [
  { label: 'xⁿ', insert: '^{}', cursorBack: 1 },
  { label: 'xₙ', insert: '_{}', cursorBack: 1 },
  { label: 'a/b', insert: '\\dfrac{}{}', cursorBack: 3 },
  { label: '√', insert: '\\sqrt{}', cursorBack: 1 },
  { label: '| |', insert: '| |', cursorBack: 1 },
  { label: '±', insert: '\\pm ' },
  { label: 'Δ', insert: '\\Delta ' },
  { label: '≥', insert: '\\ge ' },
  { label: '≤', insert: '\\le ' },
  { label: '≠', insert: '\\ne ' },
  { label: '⇔', insert: '\\iff ' },
  { label: '⇒', insert: '\\Rightarrow ' },
  { label: '∈', insert: '\\in ' },
  { label: '×', insert: '\\times ' },
  { label: '·', insert: '\\cdot ' },
  { label: '( )', insert: '( )', cursorBack: 1 },
  { label: '{ }', insert: '\\{\\}', cursorBack: 2 },
];

const QUICK_CHIPS = {
  vi: [
    'Elip khác hypebol thế nào?',
    'Vì sao elip cần a > c?',
    'Cách tìm tiêu điểm và đường chuẩn',
    'Giúp mình làm bài 7.24',
  ],
  en: [
    'How is an ellipse different from a hyperbola?',
    'How do I find the focus and directrix?',
    'Help me with Exercise 7.24',
  ],
};

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function loadConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

type TutorTabProps = {
  lang: 'vi' | 'en';
  pendingItem?: SgkItem | null;
  onPendingHandled?: () => void;
};

export const TutorTab: React.FC<TutorTabProps> = ({ lang, pendingItem, onPendingHandled }) => {
  const [conversations, setConversations] = useState<Conversation[]>(() => loadConversations());
  const [activeId, setActiveId] = useState<string | null>(() => loadConversations()[0]?.id ?? null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastPayload, setLastPayload] = useState<{ text: string; forceFull: boolean } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [selectedSgkId, setSelectedSgkId] = useState('');

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    } catch {
      // ignore storage quota errors
    }
  }, [conversations]);

  const activeConv = useMemo(
    () => conversations.find((c) => c.id === activeId) ?? null,
    [conversations, activeId]
  );

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages.length, loading]);

  const createNewConv = (firstText?: string): Conversation => {
    const id = `conv-${Date.now()}`;
    const conv: Conversation = {
      id,
      title: firstText ? firstText.slice(0, 42) : lang === 'vi' ? 'Cuộc trò chuyện mới' : 'New chat',
      dateKey: todayKey(),
      updatedAt: Date.now(),
      messages: [],
    };
    setConversations((prev) => [conv, ...prev]);
    setActiveId(id);
    return conv;
  };

  const sendMessage = async (rawText: string, forceFullSolution = false, overrideConvId?: string) => {
    const converted = convertPlainMathToLatex(rawText.trim());
    if (!converted || loading) return;

    setErrorMsg(null);
    setLastPayload({ text: rawText, forceFull: forceFullSolution });

    let targetId = overrideConvId ?? activeId;
    let existingMessages: ChatMessage[] = [];
    if (!targetId) {
      const fresh = createNewConv(rawText.trim());
      targetId = fresh.id;
    } else {
      const found = conversations.find((c) => c.id === targetId);
      existingMessages = found?.messages ?? [];
    }

    const userMsg: ChatMessage = {
      id: `m-${Date.now()}-u`,
      role: 'user',
      text: converted,
      createdAt: Date.now(),
    };

    const nextMessages = [...existingMessages, userMsg];

    setConversations((prev) =>
      prev.map((c) =>
        c.id === targetId
          ? {
              ...c,
              title: c.messages.length === 0 ? rawText.trim().slice(0, 42) : c.title,
              updatedAt: Date.now(),
              messages: nextMessages,
            }
          : c
      )
    );

    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang,
          scope: TUTOR_CONTEXT.scope[lang],
          outOfScopeNote: TUTOR_CONTEXT.outOfScopeNote[lang],
          forceFullSolution,
          messages: nextMessages.map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.reply) {
        const friendly =
          res.status === 429
            ? lang === 'vi'
              ? 'Đã vượt hạn mức AI tạm thời. Vui lòng thử lại sau ít phút (các tab khác vẫn hoạt động bình thường).'
              : 'Temporary AI quota reached. Please try again shortly (other tabs work normally).'
            : res.status === 503 || res.status === 403
            ? lang === 'vi'
              ? 'Chưa sẵn sàng kết nối gia sư AI. Bạn vẫn có thể xem đầy đủ Lý thuyết, SGK và Luyện tập.'
              : 'AI tutor connection is unavailable right now. Theory, Textbook, and Practice still work normally.'
            : lang === 'vi'
            ? 'Không thể kết nối gia sư AI. Kiểm tra mạng và thử lại.'
            : 'Could not reach the AI tutor. Check your connection and try again.';
        setErrorMsg(friendly);
        setLoading(false);
        return;
      }

      const botMsg: ChatMessage = {
        id: `m-${Date.now()}-a`,
        role: 'assistant',
        text: data.reply,
        createdAt: Date.now(),
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetId
            ? { ...c, updatedAt: Date.now(), messages: [...c.messages, botMsg] }
            : c
        )
      );
    } catch {
      setErrorMsg(
        lang === 'vi'
          ? 'Mất kết nối mạng. Vui lòng thử lại.'
          : 'Network error. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Handle "Ask tutor about this item" jumps from Tab 3
  useEffect(() => {
    if (!pendingItem) return;
    const prompt =
      lang === 'vi'
        ? `Giúp mình hiểu và làm ${pendingItem.name.vi}:\n${pendingItem.problem.vi}`
        : `Help me understand and solve ${pendingItem.name.en}:\n${pendingItem.problem.en}`;
    const conv = createNewConv(pendingItem.name[lang]);
    onPendingHandled?.();
    void sendMessage(prompt, false, conv.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingItem]);

  const insertAtCursor = (snippet: string, cursorBack = 0) => {
    const el = inputRef.current;
    if (!el) {
      setInput((prev) => prev + snippet);
      return;
    }
    const start = el.selectionStart ?? input.length;
    const end = el.selectionEnd ?? input.length;
    const next = input.slice(0, start) + snippet + input.slice(end);
    setInput(next);
    setTimeout(() => {
      el.focus();
      const pos = start + snippet.length - cursorBack;
      el.setSelectionRange(pos, pos);
    }, 0);
  };

  const previewText = useMemo(() => {
    if (!input.trim()) return '';
    const hasMath = input.includes('$') || /sqrt\(|[a-zA-Z]\^\d+|>=|<=|!=/.test(input);
    return hasMath ? convertPlainMathToLatex(input) : '';
  }, [input]);

  const exportTxt = () => {
    if (!activeConv) return;
    const lines = [
      `${activeConv.title} (${activeConv.dateKey})`,
      '='.repeat(40),
      '',
      ...activeConv.messages.map((m) => `[${m.role === 'user' ? 'Student' : 'Tutor'}]\n${m.text}\n`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tutor-${activeConv.dateKey}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const groupedHistory = useMemo(() => {
    const map = new Map<string, Conversation[]>();
    for (const c of conversations) {
      const list = map.get(c.dateKey) ?? [];
      list.push(c);
      map.set(c.dateKey, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [conversations]);

  const historyContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 p-3 dark:border-slate-800">
        <button
          type="button"
          onClick={() => {
            createNewConv();
            setDrawerOpen(false);
          }}
          className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-sky-600 px-3 text-xs font-medium text-white hover:bg-sky-700 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {lang === 'vi' ? 'Hội thoại mới' : 'New chat'}
        </button>
        {drawerOpen && (
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {groupedHistory.length === 0 && (
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-6">
            {lang === 'vi' ? 'Chưa có lịch sử hội thoại.' : 'No saved chats yet.'}
          </p>
        )}
        {groupedHistory.map(([dateKey, items]) => (
          <div key={dateKey} className="space-y-1.5">
            <div className="text-[11px] font-medium text-slate-400 font-mono">{dateKey}</div>
            {items.map((conv) => (
              <div
                key={conv.id}
                className={`group flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs transition-colors ${
                  conv.id === activeId
                    ? 'bg-sky-50 text-sky-900 dark:bg-sky-950/60 dark:text-sky-100'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {renamingId === conv.id ? (
                  <input
                    autoFocus
                    value={renameText}
                    onChange={(e) => setRenameText(e.target.value)}
                    onBlur={() => {
                      if (renameText.trim()) {
                        setConversations((prev) =>
                          prev.map((c) => (c.id === conv.id ? { ...c, title: renameText.trim() } : c))
                        );
                      }
                      setRenamingId(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') e.currentTarget.blur();
                    }}
                    className="flex-1 rounded border border-sky-400 bg-white px-1.5 py-0.5 text-xs dark:bg-slate-900"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveId(conv.id);
                      setDrawerOpen(false);
                    }}
                    className="flex-1 truncate text-left py-1 cursor-pointer"
                  >
                    {conv.title}
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Rename"
                  onClick={() => {
                    setRenamingId(conv.id);
                    setRenameText(conv.title);
                  }}
                  className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Delete"
                  onClick={() => {
                    setConversations((prev) => {
                      const next = prev.filter((c) => c.id !== conv.id);
                      if (activeId === conv.id) setActiveId(next[0]?.id ?? null);
                      return next;
                    });
                  }}
                  className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="border-t border-slate-200 p-3 space-y-2 dark:border-slate-800">
        {activeConv && activeConv.messages.length > 0 && (
          <button
            type="button"
            onClick={exportTxt}
            className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {lang === 'vi' ? 'Xuất ra file .txt' : 'Export .txt'}
          </button>
        )}
        {conversations.length > 0 && !confirmClearAll && (
          <button
            type="button"
            onClick={() => setConfirmClearAll(true)}
            className="inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-lg text-xs text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {lang === 'vi' ? 'Xoá tất cả lịch sử' : 'Clear all history'}
          </button>
        )}
        {confirmClearAll && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-xs space-y-1.5 dark:border-rose-800 dark:bg-rose-950/40">
            <p className="text-rose-800 dark:text-rose-200">
              {lang === 'vi' ? 'Xoá toàn bộ hội thoại?' : 'Delete all chats?'}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setConversations([]);
                  setActiveId(null);
                  setConfirmClearAll(false);
                }}
                className="flex-1 rounded bg-rose-600 py-1 font-medium text-white cursor-pointer"
              >
                {lang === 'vi' ? 'Xoá' : 'Delete'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                className="flex-1 rounded border border-slate-300 bg-white py-1 text-slate-700 cursor-pointer dark:bg-slate-900 dark:text-slate-200"
              >
                {lang === 'vi' ? 'Huỷ' : 'Cancel'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="grid gap-4 lg:grid-cols-[260px_1fr] items-start">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block h-[640px] rounded-xl border border-slate-200 bg-white overflow-hidden dark:border-slate-800 dark:bg-slate-900">
        {historyContent}
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setDrawerOpen(false)} />
          <aside className="relative z-10 h-full w-72 bg-white shadow-xl dark:bg-slate-900">
            {historyContent}
          </aside>
        </div>
      )}

      {/* Main chat pane */}
      <section className="flex h-[680px] lg:h-[640px] flex-col rounded-xl border border-slate-200 bg-white overflow-hidden dark:border-slate-800 dark:bg-slate-900">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5 dark:border-slate-800">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden inline-flex h-9 items-center gap-1 rounded-lg border border-slate-300 px-2.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <History className="w-4 h-4" />
              {lang === 'vi' ? 'Lịch sử' : 'History'}
            </button>
            <h2 className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
              {activeConv?.title ?? (lang === 'vi' ? 'Gia sư AI · Ba đường conic' : 'AI Tutor · Conic Sections')}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedSgkId}
              onChange={(e) => {
                const id = e.target.value;
                setSelectedSgkId('');
                const item = SGK_ITEMS.find((s) => s.id === id);
                if (!item) return;
                const prompt =
                  lang === 'vi'
                    ? `Giúp mình bài này (${item.name.vi}):\n${item.problem.vi}`
                    : `Help me with this item (${item.name.en}):\n${item.problem.en}`;
                void sendMessage(prompt);
              }}
              className="min-h-[36px] max-w-[190px] rounded-lg border border-slate-300 bg-slate-50 px-2 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="">{lang === 'vi' ? 'Chọn bài SGK để hỏi…' : 'Ask about SGK item…'}</option>
              {SGK_ITEMS.map((item) => (
                <option key={item.id} value={item.id}>
                  Tr.{item.page} · {item.name[lang]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {(!activeConv || activeConv.messages.length === 0) && (
            <div className="space-y-4 py-6 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                {lang === 'vi'
                  ? 'Hỏi bất kỳ điều gì về elip, hypebol, parabol. Gia sư sẽ gợi mở từng bước trước khi đưa lời giải đầy đủ.'
                  : 'Ask anything about ellipses, hyperbolas, or parabolas. The tutor guides you step by step before showing the full solution.'}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {QUICK_CHIPS[lang].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => void sendMessage(chip)}
                    className="min-h-[38px] rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50 hover:border-sky-300 hover:text-sky-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-600 cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeConv?.messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`group relative max-w-[88%] rounded-2xl px-4 py-2.5 text-sm ${
                  m.role === 'user'
                    ? 'bg-sky-600 text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                }`}
              >
                <RichText text={m.text} className={m.role === 'user' ? 'text-white' : ''} />
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(m.text);
                      setCopiedId(m.id);
                      setTimeout(() => setCopiedId(null), 1500);
                    } catch {
                      // ignore
                    }
                  }}
                  aria-label="Copy message"
                  className={`mt-1 inline-flex items-center gap-1 text-[11px] opacity-75 hover:opacity-100 cursor-pointer ${
                    m.role === 'user' ? 'text-sky-100' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {copiedId === m.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copiedId === m.id ? (lang === 'vi' ? 'Đã chép' : 'Copied') : lang === 'vi' ? 'Chép' : 'Copy'}
                </button>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {lang === 'vi' ? 'Đang soạn gợi ý…' : 'Typing a hint…'}
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 flex items-center justify-between gap-2 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
              <span>{errorMsg}</span>
              {lastPayload && (
                <button
                  type="button"
                  onClick={() => void sendMessage(lastPayload.text, lastPayload.forceFull)}
                  className="underline font-semibold shrink-0 cursor-pointer"
                >
                  {lang === 'vi' ? 'Thử lại' : 'Retry'}
                </button>
              )}
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Input Composer */}
        <div className="border-t border-slate-200 bg-slate-50/70 p-3 space-y-2 dark:border-slate-800 dark:bg-slate-950/60">
          {/* Math symbol toolbar */}
          <div className="flex gap-1 overflow-x-auto no-scrollbar pb-0.5">
            {MATH_SYMBOLS.map((sym) => (
              <button
                key={sym.label}
                type="button"
                onClick={() => insertAtCursor(sym.insert, sym.cursorBack)}
                className="min-h-[34px] shrink-0 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-mono text-slate-700 hover:bg-sky-50 hover:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
              >
                {sym.label}
              </button>
            ))}
          </div>

          {/* Live KaTeX Preview */}
          {previewText && (
            <div className="rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-xs dark:border-sky-900/60 dark:bg-slate-900">
              <span className="text-[11px] font-medium text-slate-400 mr-2">
                {lang === 'vi' ? 'Xem trước:' : 'Preview:'}
              </span>
              <RichText text={previewText} className="inline" />
            </div>
          )}

          <div className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void sendMessage(input);
                }
              }}
              placeholder={
                lang === 'vi'
                  ? 'Nhập câu hỏi (ví dụ: x^2/25 + y^2/16 = 1 tìm tiêu điểm)…'
                  : 'Ask a question (e.g. find foci of x^2/25 + y^2/16 = 1)…'
              }
              className="flex-1 resize-none rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            <button
              type="button"
              disabled={loading || !input.trim()}
              onClick={() => void sendMessage(input)}
              aria-label={lang === 'vi' ? 'Gửi' : 'Send'}
              className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-lg bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

          {activeConv && activeConv.messages.length > 0 && (
            <div className="flex justify-end">
              <button
                type="button"
                disabled={loading}
                onClick={() =>
                  void sendMessage(
                    lang === 'vi' ? 'Cho mình xem lời giải đầy đủ.' : 'Please show me the full solution.',
                    true
                  )
                }
                className="text-xs font-medium text-sky-700 hover:underline dark:text-sky-300 cursor-pointer"
              >
                {lang === 'vi' ? 'Cho mình xem lời giải đầy đủ' : 'Show full solution'}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
