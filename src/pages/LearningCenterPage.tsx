import { useState } from 'react';
import { BookOpen, CheckCircle2, XCircle, RotateCcw, AlertTriangle } from 'lucide-react';
import { LEARNING_MODULES, QUIZ_QUESTIONS } from '../data/educationData';
import { useApp } from '../context/AppContext';

export function LearningCenterPage() {
  const { navigate } = useApp();
  const [bannerFailed, setBannerFailed] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const categories = ['All', ...Array.from(new Set(LEARNING_MODULES.map((m) => m.category)))];
  const visibleModules =
    selectedCategory === 'All'
      ? LEARNING_MODULES
      : LEARNING_MODULES.filter((m) => m.category === selectedCategory);

  const correctCount = QUIZ_QUESTIONS.filter((q) => answers[q.id] === q.correctIndex).length;

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3">
          <div className="text-xs font-mono text-blue-600 dark:text-cyan-400">
            Interactive Cyber Safety Education
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white text-balance">
            Learn to Spot Scams Before You Click
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
            Study real-world scam patterns using safe, fictionalized examples across UPI payments, phishing links, fake job offers, OTP traps, and Digital Arrest impersonation.
          </p>
          <div className="pt-1 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('scan-message')}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
            >
              Test a Real Message
            </button>
            <button
              type="button"
              onClick={() => navigate('india-help')}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold"
            >
              India 1930 Guide
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 min-h-[200px] bg-slate-900 relative">
          {!bannerFailed ? (
            <img
              src="/src/assets/images/learning_safety_banner_1796541692498.jpg"
              alt="Laptop and smartphone on a clean desk representing safe digital habits"
              referrerPolicy="no-referrer"
              onError={() => setBannerFailed(true)}
              className="w-full h-full lg:h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-8 text-cyan-400">
              <BookOpen className="w-10 h-10" />
            </div>
          )}
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              selectedCategory === cat
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Learning Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visibleModules.map((mod) => (
          <div
            key={mod.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
          >
            <div className="space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {mod.category} <span aria-hidden="true">·</span> {mod.readTime}
              </div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {mod.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {mod.summary}
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                Fictional Example (Do Not Trust)
              </div>
              <p className="text-xs font-mono text-slate-800 dark:text-slate-200 leading-relaxed">
                {mod.fictionalExample}
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                Key Warning Signals
              </div>
              <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                {mod.redFlags.map((rf, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" />
                    <span>{rf}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-blue-700 dark:text-cyan-400 font-medium">
              Golden Rule: {mod.goldenRule}
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Scam Recognition Quiz */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Interactive Scam Recognition Quiz
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Test your instincts on 4 common real-world scenarios.
            </p>
          </div>
          {quizSubmitted && (
            <div className="flex items-center gap-3">
              <span className="font-mono text-sm font-bold tabular-nums text-blue-600 dark:text-cyan-400">
                Score: {correctCount} / {QUIZ_QUESTIONS.length}
              </span>
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setQuizSubmitted(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retry
              </button>
            </div>
          )}
        </div>

        <div className="space-y-6">
          {QUIZ_QUESTIONS.map((q, qIdx) => {
            const picked = answers[q.id];
            return (
              <div
                key={q.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3"
              >
                <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
                  {qIdx + 1}. {q.scenario}
                </p>
                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = picked === optIdx;
                    const isCorrect = optIdx === q.correctIndex;
                    let borderClass =
                      'border-slate-200 dark:border-slate-800 hover:border-blue-500';
                    if (quizSubmitted) {
                      if (isCorrect) {
                        borderClass = 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30';
                      } else if (isPicked) {
                        borderClass = 'border-red-500 bg-red-50/70 dark:bg-red-950/30';
                      }
                    } else if (isPicked) {
                      borderClass = 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/30';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={quizSubmitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={`w-full text-left px-4 py-2.5 rounded-lg border text-xs transition-colors flex items-center justify-between gap-3 ${borderClass}`}
                      >
                        <span className="text-slate-800 dark:text-slate-200">{opt}</span>
                        {quizSubmitted && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                        {quizSubmitted && isPicked && !isCorrect && (
                          <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {quizSubmitted && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-3 rounded-lg">
                    <strong className="text-slate-900 dark:text-white">Explanation: </strong>
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {!quizSubmitted && (
          <button
            type="button"
            disabled={Object.keys(answers).length < QUIZ_QUESTIONS.length}
            onClick={() => setQuizSubmitted(true)}
            className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-50"
          >
            Check Answers ({Object.keys(answers).length}/{QUIZ_QUESTIONS.length} answered)
          </button>
        )}
      </div>
    </div>
  );
}
