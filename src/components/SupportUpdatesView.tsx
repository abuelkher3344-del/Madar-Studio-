import React, { useState } from 'react';
import { Send, CheckCircle2, LifeBuoy, Loader2, ShieldCheck, Check, AlertCircle } from 'lucide-react';
import type { AppLang } from '../types/editor';
import type { TranslationPack } from '../i18n/translations';
import { CHANGELOG_RELEASES } from '../data/studioCatalog';

interface SupportUpdatesViewProps {
  t: TranslationPack;
  lang: AppLang;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

export const SupportUpdatesView: React.FC<SupportUpdatesViewProps> = ({ t, lang }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text:
        lang === 'ar'
          ? 'مرحباً بك في الدعم الفني المباشر لمدار ستوديو. كيف يمكنني مساعدتك اليوم في المونتاج أو تصدير 4K أو المزامنة السحابية؟'
          : 'Welcome to Madar Studio 24/7 technical support. How can I assist you with editing, 4K export, or cloud backups today?',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('export-4k');
  const [ticketMsg, setTicketMsg] = useState('');
  const [ticketLoading, setTicketLoading] = useState(false);
  const [ticketSuccess, setTicketSuccess] = useState<string | null>(null);
  const [ticketError, setTicketError] = useState<string | null>(null);

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;
    const text = chatInput.trim();
    setChatInput('');
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text }]);
    setChatLoading(true);

    try {
      const res = await fetch('/api/ai/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, language: lang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Support request failed');

      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: data.reply || '' },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: err instanceof Error ? err.message : 'Unable to reach support assistant right now.',
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setTicketError(null);
    setTicketSuccess(null);

    if (!name.trim() || !email.includes('@') || !ticketMsg.trim()) {
      setTicketError(
        lang === 'ar'
          ? 'يرجى إدخال الاسم وبريد إلكتروني صحيح ووصف المشكلة.'
          : 'Please enter your name, a valid email address, and issue details.'
      );
      return;
    }

    setTicketLoading(true);
    try {
      const res = await fetch('/api/support/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, category, message: ticketMsg }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit ticket');

      setTicketSuccess(`${t.support.ticketSuccess} (${data.ticket?.id})`);
      setName('');
      setEmail('');
      setTicketMsg('');
    } catch (err) {
      setTicketError(err instanceof Error ? err.message : 'Failed to submit ticket');
    } finally {
      setTicketLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#F6F7F9] dark:bg-[#0B0D11] text-neutral-900 dark:text-neutral-100">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10 lg:py-14 space-y-10">
        <div className="max-w-2xl border-b border-neutral-200 dark:border-white/8 pb-7">
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-neutral-950 dark:text-white">
            {t.support.title}
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-neutral-600 dark:text-neutral-400">
            {t.support.lead}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* 24/7 Live AI Technical Support */}
          <div className="lg:col-span-7 flex flex-col rounded-2xl border border-neutral-200 dark:border-white/8 bg-white dark:bg-[#12161D] overflow-hidden">
            <div className="flex items-center gap-2.5 border-b border-neutral-200 dark:border-white/8 px-6 py-4">
              <LifeBuoy className="w-5 h-5 text-amber-500" />
              <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
                {t.support.chatTitle}
              </h2>
            </div>

            <div className="flex-1 p-5 space-y-3.5 max-h-[420px] overflow-y-auto">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-amber-500 text-neutral-950 font-medium'
                        : 'border border-neutral-200 dark:border-white/8 bg-neutral-50 dark:bg-[#0B0D11] text-neutral-800 dark:text-neutral-200'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex items-center gap-2 text-xs text-neutral-500">
                  <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
                  <span>{t.studio.aiPanel.working}</span>
                </div>
              )}
            </div>

            <form
              onSubmit={handleSendChat}
              className="flex items-center gap-2.5 border-t border-neutral-200 dark:border-white/8 p-4 bg-neutral-50 dark:bg-[#0D1016]"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={t.support.chatPlaceholder}
                className="flex-1 rounded-lg border border-neutral-300 dark:border-white/12 bg-white dark:bg-[#12161D] px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white focus:border-amber-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={chatLoading || !chatInput.trim()}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-amber-400 disabled:opacity-45 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{t.support.send}</span>
              </button>
            </form>
          </div>

          {/* Direct Support Ticket Form */}
          <div className="lg:col-span-5 rounded-2xl border border-neutral-200 dark:border-white/8 bg-white dark:bg-[#12161D] p-6">
            <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
              {t.support.ticketTitle}
            </h2>

            {ticketSuccess && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{ticketSuccess}</span>
              </div>
            )}

            {ticketError && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{ticketError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitTicket} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  {t.support.nameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-neutral-300 dark:border-white/12 bg-neutral-50 dark:bg-[#0B0D11] px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  {t.support.emailLabel}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-neutral-300 dark:border-white/12 bg-neutral-50 dark:bg-[#0B0D11] px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  {t.support.categoryLabel}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-neutral-300 dark:border-white/12 bg-neutral-50 dark:bg-[#0B0D11] px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-amber-500 focus:outline-none"
                >
                  <option value="export-4k">4K Export & Codecs</option>
                  <option value="cloud-sync">Cloud Sync & Encryption</option>
                  <option value="ai-tools">AI Auto-Edit & Sync</option>
                  <option value="mobile-pwa">Desktop / Mobile Installation</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  {t.support.messageLabel}
                </label>
                <textarea
                  rows={3}
                  required
                  value={ticketMsg}
                  onChange={(e) => setTicketMsg(e.target.value)}
                  className="w-full rounded-lg border border-neutral-300 dark:border-white/12 bg-neutral-50 dark:bg-[#0B0D11] p-3 text-sm text-neutral-900 dark:text-white focus:border-amber-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={ticketLoading}
                className="w-full rounded-lg bg-amber-500 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-amber-400 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {ticketLoading ? '...' : t.support.submitTicket}
              </button>
            </form>
          </div>
        </div>

        {/* Software Updates & Stability Changelog */}
        <section className="rounded-2xl border border-neutral-200 dark:border-white/8 bg-white dark:bg-[#12161D] p-6 sm:p-8">
          <div className="flex items-center gap-2.5 border-b border-neutral-200 dark:border-white/8 pb-4">
            <ShieldCheck className="w-5 h-5 text-amber-500" />
            <h2 className="font-display text-lg font-bold text-neutral-950 dark:text-white">
              {t.support.changelogTitle}
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {CHANGELOG_RELEASES.map((rel) => (
              <div
                key={rel.version}
                className="rounded-xl border border-neutral-200 dark:border-white/8 bg-neutral-50 dark:bg-[#0D1016] p-5"
              >
                <p className="font-mono-tabular text-xs font-semibold text-amber-600 dark:text-amber-400">
                  {lang === 'ar' ? `الإصدار ${rel.version} · ${rel.dateAr}` : `Version ${rel.version} · ${rel.dateEn}`}
                </p>
                <h3 className="mt-1.5 font-display text-base font-bold text-neutral-950 dark:text-white">
                  {lang === 'ar' ? rel.titleAr : rel.titleEn}
                </h3>
                <ul className="mt-3 space-y-2 text-xs sm:text-sm text-neutral-600 dark:text-neutral-300">
                  {(lang === 'ar' ? rel.notesAr : rel.notesEn).map((note, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
