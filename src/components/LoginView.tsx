import { useState, type FormEvent } from 'react';
import { ArrowRight, CalendarClock, Delete, KeyRound, Loader2, ShieldCheck } from 'lucide-react';
import { normalizeEmployeeCode } from '../utils/format';
import { getNextMonthlyTrainingSchedule } from '../utils/schedule';

interface LoginViewProps {
  isLive: boolean;
  targetCourseId?: string;
  onLogin: (code: string) => Promise<void>;
  onOpenConnection: () => void;
}

const KEYPAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLEAR', '0', 'BACK'];

export function LoginView({ isLive, targetCourseId, onLogin, onOpenConnection }: LoginViewProps) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const nextSchedule = getNextMonthlyTrainingSchedule();

  const handleSubmit = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (code.length < 4) {
      setError('출퇴근번호 4자리를 모두 입력해 주세요. (Enter 4-digit code)');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await onLogin(code);
    } catch (err) {
      setError(err instanceof Error ? err.message : '로그인에 실패했습니다.');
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
            <ShieldCheck className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-ink-900 sm:text-2xl">
            직원 안전교육 로그인
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Employee Safety Training Login
          </p>
          <p className="mt-3 text-xs leading-relaxed text-ink-600">
            출퇴근 시 사용하는 <strong>출퇴근번호 4자리</strong>를 입력해 주세요.
            <br />
            Please enter your 4-digit attendance code.
          </p>

          <div className="mt-3 w-full rounded-2xl border border-brand-100 bg-brand-50/70 px-3.5 py-2.5 text-left text-xs text-brand-900">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-bold text-brand-700">
                <CalendarClock className="h-3.5 w-3.5" />
                정기 안전보건교육 일정
              </span>
              <span className="rounded-full bg-brand-700 px-2 py-0.5 text-[11px] font-bold text-white">
                {nextSchedule.dDayText}
              </span>
            </div>
            <p className="mt-1 font-semibold text-ink-800">
              매월 마지막 주 월요일 오후 4:00 ~ 5:00 (Google Meet)
            </p>
            <p className="mt-0.5 text-[11px] text-ink-600">다음 교육: {nextSchedule.displayKo}</p>
          </div>

          {targetCourseId && (
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
              지정 교육({targetCourseId}) 바로 입장 링크
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="emp-code" className="sr-only">
              출퇴근번호 4자리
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
                  '초기화'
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
                <span>확인 중...</span>
              </>
            ) : (
              <>
                <span>교육 입장하기 / Start</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        {!isLive && (
          <div className="mt-5 rounded-2xl border border-warn-100 bg-warn-50 p-3.5 text-xs text-warn-700">
            <p className="font-semibold">현재 로컬 체험 모드로 실행 중입니다</p>
            <p className="mt-1 leading-relaxed">
              테스트 번호 <strong>1234</strong> (또는 5678, 0000)로 바로 체험해 보세요. 실제 사내
              출퇴근번호를 사용하려면{' '}
              <button
                type="button"
                onClick={onOpenConnection}
                className="font-bold underline"
              >
                구글 시트 연동 설정
              </button>
              을 완료해 주세요.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
