import { useEffect, useRef, useState } from 'react';
import { Send, Loader2, ShieldAlert, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  SUPPORTED_LANGUAGES,
  type AssistantMessage,
  type SupportedLanguage,
} from '../types/scamShield';
import {
  detectClientSensitiveInput,
  redactClientSensitiveInput,
} from '../utils/clientSecurity';

const QUICK_PROMPTS = [
  'What should I do immediately after accidentally sharing an OTP?',
  'Is an SMS asking for Rs 10 to reschedule an India Post parcel genuine?',
  'How do I verify if a job offer or internship email is fake?',
  'How can I report an online financial scam in India?',
  'How can I protect my parents from Digital Arrest and UPI scams?',
];

export function AssistantPage() {
  const { language, assistantSeedPrompt, setAssistantSeedPrompt } = useApp();
  const [chatLang, setChatLang] = useState<SupportedLanguage>(language);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Hello, I am ScamShield Guardian. Ask me whether a message, call, link, or job offer looks suspicious, or what to do if you clicked a link or shared an OTP. For your safety, never share your passwords, OTPs, UPI PINs, or full card numbers here.',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (assistantSeedPrompt) {
      setInput(assistantSeedPrompt);
      setAssistantSeedPrompt('');
    }
  }, [assistantSeedPrompt, setAssistantSeedPrompt]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setError('');
    const userMsg: AssistantMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const resp = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          language: chatLang,
          history: nextHistory
            .filter((m) => m.id !== 'welcome')
            .slice(-10)
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'ScamShield Guardian could not respond.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `m_${Date.now()}`,
          role: 'model',
          text: String(data.reply),
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach assistant.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 shrink-0">
            {!avatarFailed ? (
              <img
                src="/src/assets/images/avatar_guardian_analyst_1796541691863.jpg"
                alt="ScamShield Guardian emblem"
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-cyan-400">
                <ShieldAlert className="w-6 h-6" />
              </div>
            )}
          </div>
          <div>
            <h1 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              ScamShield Guardian
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Concise, responsible cybersecurity guidance · Never asks for OTPs, PINs, or passwords
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="guardian-lang" className="text-xs text-slate-500 dark:text-slate-400">
            Language:
          </label>
          <select
            id="guardian-lang"
            value={chatLang}
            onChange={(e) => setChatLang(e.target.value as SupportedLanguage)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Quick question chips */}
      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => void sendMessage(q)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 dark:hover:border-cyan-500 text-xs text-slate-700 dark:text-slate-300 text-left transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Transcript */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col h-[500px]">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })}
          {loading && (
            <div className="flex justify-start">
              <div className="rounded-xl px-4 py-3 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ScamShield Guardian is drafting guidance...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {detectClientSensitiveInput(input).length > 0 && (
          <div className="mx-5 mb-2 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/40 p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="text-amber-800 dark:text-amber-300">
              Detected {detectClientSensitiveInput(input).join(', ')}. Never share live credentials.
            </span>
            <button
              type="button"
              onClick={() => setInput((prev) => redactClientSensitiveInput(prev))}
              className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white font-semibold whitespace-nowrap shrink-0"
            >
              Redact Before Sending
            </button>
          </div>
        )}

        {error && (
          <div className="mx-5 mb-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 p-2.5 flex items-center gap-2 text-xs text-red-700 dark:text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask ScamShield Guardian about any suspicious message, link, or recovery step..."
            className="flex-1 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
