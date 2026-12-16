import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  Delete,
  GraduationCap,
  KeyRound,
  Loader2,
} from 'lucide-react';
import { normalizeEmployeeCode } from '../utils/format';
import { UI_TEXT, type QuizLang } from '../utils/i18n';
import { getNextMonthlyTrainingSchedule } from '../utils/schedule';

interface LoginViewProps {
  isLive: boolean;
  lang: QuizLang;
  targetCourseId?: string;
  onLogin: (code: string) => Promise<void>;
  onOpenConnection: () => void;
  onOpenGuide: () => void;
}

const KEYPAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLEAR', '0', 'BACK'];

export function LoginView({
  isLive,
  lang,
  targetCourseId,
  onLogin,
  onOpenConnection,
  onOpenGuide,
}: LoginViewProps) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const nextSchedule = getNextMonthlyTrainingSchedule();
  const t = UI_TEXT[lang];

  const nextDateText =
    lang === 'zh'
      ? nextSchedule.displayZh
      : lang === 'bn'
        ? nextSchedule.displayBn
        : nextSchedule.displayKo;

  const handleSubmit = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (code.length < 4) {
      setError(t.loginCodeError);
      return;
    }
    setLoading(true);
    setError('');
    try {
      await onLogin(code);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.loginCodeError);
    } finally {
      setLoading(false);
    }
  };

  const handlePadClick = (key: string) => {
    setError('');
    if (key === 'CLEAR') {
      setCode('');
      return;
    }
    if (key === 'BACK') {
      setCode((prev) => prev.slice(0, -1));
      return;
    }
    setCode((prev) => (prev.length < 4 ? prev + key : prev));
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center px-4 py-8">
      <div className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-700 text-white shadow-md">
            <GraduationCap className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-ink-900 sm:text-2xl">{t.loginTitle}</h1>
          <p className="mt-1 text-xs font-medium text-ink-500 sm:text-sm">{t.loginSub}</p>
          <p className="mt-2.5 text-xs leading-relaxed text-ink-600">{t.loginDesc}</p>

          <div className="mt-3 w-full rounded-2xl border border-brand-100 bg-brand-50/70 px-3.5 py-2.5 text-left text-xs text-brand-900">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-bold text-brand-700">
                <CalendarClock className="h-3.5 w-3.5" />
                {t.loginRegularTitle}
              </span>
              <span className="rounded-full bg-brand-700 px-2 py-0.5 text-[11px] font-bold text-white">
                {nextSchedule.dDayText}
              </span>
            </div>
            <p className="mt-1 font-semibold text-ink-800">{t.loginRegularLine}</p>
            <p className="mt-0.5 text-[11px] text-ink-600">
              {t.loginNextDatePrefix}: {nextDateText}
            </p>
          </div>

          {targetCourseId && (
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
              {t.loginDirectBadge(targetCourseId)}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="emp-code" className="sr-only">
              {t.loginDesc}
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />
              <input
                id="emp-code"
                type="password"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={4}
                value={code}
                onChange={(e) => {
                  setError('');
                  setCode(normalizeEmployeeCode(e.target.value));
                }}
                placeholder="••••"
                className="w-full rounded-2xl border border-surface-200 bg-surface-50 py-3.5 pl-12 pr-4 text-center text-2xl font-bold tracking-[0.5em] text-ink-900 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-100"
              />
            </div>

            <div className="mt-3 flex justify-center gap-2">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={`h-2.5 w-10 rounded-full transition-colors ${
                    code.length > idx ? 'bg-brand-600' : 'bg-surface-200'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* 모바일·현장 친화 숫자 키패드 */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            {KEYPAD.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => handlePadClick(key)}
                className={`flex h-12 items-center justify-center rounded-xl border text-base font-semibold transition active:scale-95 ${
                  key === 'CLEAR' || key === 'BACK'
                    ? 'border-surface-200 bg-surface-100 text-xs text-ink-600 hover:bg-surface-200'
                    : 'border-surface-200 bg-white text-ink-900 hover:border-brand-200 hover:bg-brand-50'
                }`}
              >
                {key === 'CLEAR' ? (
                  t.keypadClear
                ) : key === 'BACK' ? (
                  <Delete className="h-5 w-5" />
                ) : (
                  key
                )}
              </button>
            ))}
          </div>

          {error && (
            <div className="rounded-xl border border-danger-600/20 bg-danger-50 px-3.5 py-2.5 text-center text-xs font-medium text-danger-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || code.length < 4}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-brand-700 text-sm font-bold text-white shadow-sm transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{t.loginSubmitting}</span>
              </>
            ) : (
              <>
                <span>{t.loginSubmitBtn}</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <button
          type="button"
          onClick={onOpenGuide}
          className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-brand-100 bg-brand-50/60 py-2.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-100"
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>{t.loginGuideLink}</span>
        </button>

        {!isLive && (
          <div className="mt-4 rounded-2xl border border-warn-100 bg-warn-50 p-3.5 text-xs text-warn-700">
            <p className="font-semibold">{t.loginDemoTitle}</p>
            <p className="mt-1 leading-relaxed">
              {t.loginDemoDesc}{' '}
              <button
                type="button"
                onClick={onOpenConnection}
                className="font-bold underline"
              >
                {t.loginDemoLink}
              </button>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
