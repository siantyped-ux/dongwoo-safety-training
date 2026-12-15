import { useState, type FormEvent } from 'react';
import { CheckCircle2, ExternalLink, KeyRound, Loader2, ShieldAlert, X } from 'lucide-react';
import { api } from '../services/api';

const SHEET_URL =
  'https://docs.google.com/spreadsheets/d/1fU9C2zDudTDcUKI8OGQZlQtt3hDxspVzHBgDSJCfKiI/edit';

interface AdminPinModalProps {
  mode: 'change' | 'reset';
  currentPin?: string;
  onClose: () => void;
  onPinUpdated: (newPin: string) => void;
}

export function AdminPinModal({
  mode,
  currentPin = '',
  onClose,
  onPinUpdated,
}: AdminPinModalProps) {
  const [oldPin, setOldPin] = useState(currentPin);
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const trimmedNew = newPin.trim();
    if (mode === 'change') {
      if (!oldPin.trim()) {
        setError('현재 비밀번호를 입력해 주세요.');
        return;
      }
      if (trimmedNew.length < 4) {
        setError('새 비밀번호는 4자 이상으로 입력해 주세요.');
        return;
      }
      if (trimmedNew !== confirmPin.trim()) {
        setError('새 비밀번호 확인이 일치하지 않습니다.');
        return;
      }
    } else if (trimmedNew && trimmedNew.length < 4) {
      setError('새 비밀번호는 4자 이상 입력하거나 비워두면 기본값(admin2026)으로 초기화됩니다.');
      return;
    } else if (trimmedNew && trimmedNew !== confirmPin.trim()) {
      setError('새 비밀번호 확인이 일치하지 않습니다.');
      return;
    }

    setLoading(true);
    try {
      const res =
        mode === 'change'
          ? await api.adminChangePin(oldPin.trim(), trimmedNew)
          : await api.adminResetPin(trimmedNew);
      const effectivePin = trimmedNew || 'admin2026';
      setSuccessMsg(res.message);
      onPinUpdated(effectivePin);
    } catch (err) {
      setError(err instanceof Error ? err.message : '요청 처리에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-900/55 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-surface-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl text-white ${
                mode === 'change' ? 'bg-brand-700' : 'bg-warn-600'
              }`}
            >
              {mode === 'change' ? (
                <KeyRound className="h-5 w-5" />
              ) : (
                <ShieldAlert className="h-5 w-5" />
              )}
            </div>
            <div>
              <h2 className="text-base font-bold text-ink-900">
                {mode === 'change' ? '관리자 비밀번호 변경' : '관리자 비밀번호 비상 초기화'}
              </h2>
              <p className="text-xs text-ink-500">
                {mode === 'change'
                  ? '변경 즉시 모든 기기에 새 비밀번호가 적용됩니다.'
                  : '구글 시트 소유자 인증으로 안전하게 재설정합니다.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-400 hover:bg-surface-100 hover:text-ink-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {mode === 'reset' && (
          <div className="mt-4 rounded-xl border border-warn-100 bg-warn-50 p-3.5 text-xs leading-relaxed text-warn-700">
            <p className="font-bold">초기화 절차 (본인 구글 시트 편집 권한 필요)</p>
            <ol className="mt-1.5 list-decimal space-y-1 pl-4">
              <li>
                <a
                  href={SHEET_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-brand-700 underline"
                >
                  안전교육 관리 구글 시트 열기
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                하단 <strong><code>관리자설정</code></strong> 탭의 <strong><code>B2</code> 셀</strong>에{' '}
                <strong><code>RESET</code></strong> 을 입력합니다.
              </li>
              <li>
                아래에 새 비밀번호를 입력하고 <strong>초기화 실행</strong>을 누르면 즉시 변경되며{' '}
                <code>B2</code> 셀은 자동 삭제됩니다.
              </li>
            </ol>
          </div>
        )}

        {successMsg ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl border border-safe-100 bg-safe-50 p-4 text-xs font-semibold text-safe-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="h-11 w-full rounded-xl bg-brand-700 text-sm font-bold text-white hover:bg-brand-800"
            >
              확인
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            {mode === 'change' && (
              <div>
                <label className="block text-xs font-semibold text-ink-700">현재 비밀번호</label>
                <input
                  type="password"
                  value={oldPin}
                  onChange={(e) => setOldPin(e.target.value)}
                  placeholder="현재 비밀번호 입력"
                  className="mt-1 w-full rounded-xl border border-surface-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-ink-700">
                새 비밀번호 {mode === 'reset' && '(비워두면 기본값 admin2026)'}
              </label>
              <input
                type="password"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="4자 이상 입력 (영문·숫자·특수문자 가능)"
                className="mt-1 w-full rounded-xl border border-surface-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700">새 비밀번호 확인</label>
              <input
                type="password"
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value)}
                placeholder="새 비밀번호를 한 번 더 입력"
                className="mt-1 w-full rounded-xl border border-surface-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-danger-600/20 bg-danger-50 px-3.5 py-2.5 text-xs font-medium text-danger-700">
                {error}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-surface-200 px-4 py-2.5 text-xs font-semibold text-ink-600 hover:bg-surface-100"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={loading}
                className={`inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold text-white disabled:opacity-50 ${
                  mode === 'change'
                    ? 'bg-brand-700 hover:bg-brand-800'
                    : 'bg-warn-600 hover:bg-warn-700'
                }`}
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {mode === 'change' ? '비밀번호 변경' : '비밀번호 초기화 실행'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
