import { useState } from 'react';
import { CheckCircle2, ExternalLink, Loader2, X, AlertTriangle } from 'lucide-react';
import { api, getApiUrl, setApiUrl } from '../../services/api';
import type { HealthResponse } from '../../types';

interface ConnectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

const SHEET_URL =
  'https://docs.google.com/spreadsheets/d/1fU9C2zDudTDcUKI8OGQZlQtt3hDxspVzHBgDSJCfKiI/edit';

export function ConnectionModal({ isOpen, onClose, onUpdated }: ConnectionModalProps) {
  const [url, setUrl] = useState(() => getApiUrl());
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<HealthResponse | null>(null);

  if (!isOpen) return null;

  const handleTest = async () => {
    setTesting(true);
    setResult(null);
    const res = await api.testConnection(url);
    setResult(res);
    setTesting(false);
  };

  const handleSave = () => {
    setApiUrl(url);
    onUpdated();
    onClose();
  };

  const handleResetDemo = () => {
    setUrl('');
    setApiUrl('');
    setResult(null);
    onUpdated();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-surface-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-ink-900">구글 스프레드시트 연동 설정</h2>
            <p className="mt-1 text-sm text-ink-500">
              Google Apps Script 웹 앱 URL을 입력하면 실제 사내 시트와 실시간 동기화됩니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-400 transition hover:bg-surface-100 hover:text-ink-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-brand-100 bg-brand-50 p-3.5 text-xs leading-relaxed text-brand-900">
          <p className="font-semibold">연동 절차 요약</p>
          <ol className="mt-1.5 list-decimal space-y-1 pl-4">
            <li>
              <a
                href={SHEET_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-brand-600 underline"
              >
                안전교육 관리 스프레드시트 열기
                <ExternalLink className="h-3 w-3" />
              </a>{' '}
              후 <strong>직원명단</strong> 탭 A1 셀에서 <strong>[액세스 허용]</strong> 클릭
            </li>
            <li>
              시트 메뉴 <strong>확장 프로그램 → Apps Script</strong>에 <code>apps-script/Code.gs</code>{' '}
              붙여넣기 후 <strong>웹 앱 배포</strong> (액세스: 모든 사용자)
            </li>
            <li>발급된 <code>https://script.google.com/macros/s/.../exec</code> URL을 아래에 입력</li>
          </ol>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-semibold text-ink-700">
            Apps Script 웹 앱 URL
          </label>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://script.google.com/macros/s/AKfy.../exec"
            className="mt-1.5 w-full rounded-xl border border-surface-200 px-3.5 py-2.5 text-sm text-ink-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </div>

        {result && (
          <div
            className={`mt-3 flex items-start gap-2 rounded-xl border p-3 text-xs ${
              result.ok
                ? 'border-safe-100 bg-safe-50 text-safe-700'
                : 'border-danger-600/20 bg-danger-50 text-danger-700'
            }`}
          >
            {result.ok ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <div className="space-y-0.5">
              <p className="font-semibold">
                {result.ok ? result.spreadsheetTitle || '연결 성공' : '연결 확인 실패'}
              </p>
              <p>{result.ok ? result.message : result.error}</p>
              {result.ok && typeof result.activeEmployeeCount === 'number' && (
                <p>연동된 재직 직원 수: {result.activeEmployeeCount}명</p>
              )}
            </div>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleResetDemo}
            className="rounded-xl px-3 py-2 text-xs font-medium text-ink-500 transition hover:bg-surface-100 hover:text-ink-800"
          >
            체험 모드로 전환
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTest}
              disabled={testing || !url.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-surface-200 bg-white px-4 py-2 text-sm font-semibold text-ink-700 transition hover:bg-surface-100 disabled:opacity-50"
            >
              {testing && <Loader2 className="h-4 w-4 animate-spin" />}
              연결 테스트
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="rounded-xl bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-800"
            >
              저장 후 적용
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
