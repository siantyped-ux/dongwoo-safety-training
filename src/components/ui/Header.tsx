import { Link2, LogOut, ShieldCheck, UserCog } from 'lucide-react';
import type { Employee } from '../../types';

interface HeaderProps {
  employee: Employee | null;
  isLive: boolean;
  isAdminView: boolean;
  onOpenConnection: () => void;
  onToggleAdmin: () => void;
  onLogout: () => void;
  onGoHome: () => void;
}

export function Header({
  employee,
  isLive,
  isAdminView,
  onOpenConnection,
  onToggleAdmin,
  onLogout,
  onGoHome,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-surface-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2.5 text-left transition hover:opacity-85"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-white shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold leading-tight text-brand-900 sm:text-base">
              (주)동우프론테크 안전교육
            </p>
            <p className="text-xs text-ink-500">Safety Training Portal</p>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenConnection}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              isLive
                ? 'border-safe-100 bg-safe-50 text-safe-700 hover:bg-safe-100'
                : 'border-warn-100 bg-warn-50 text-warn-700 hover:bg-warn-100'
            }`}
            title="구글 스프레드시트 연동 설정"
          >
            <Link2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{isLive ? '구글 시트 연동됨' : '체험 모드'}</span>
            <span className="sm:hidden">{isLive ? '연동' : '체험'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleAdmin}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
              isAdminView
                ? 'border-brand-700 bg-brand-700 text-white'
                : 'border-surface-200 bg-white text-ink-700 hover:bg-surface-100'
            }`}
          >
            <UserCog className="h-3.5 w-3.5" />
            <span>{isAdminView ? '직원 화면' : '관리자'}</span>
          </button>

          {employee && !isAdminView && (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1 rounded-lg border border-surface-200 bg-white px-2.5 py-1.5 text-xs font-medium text-ink-600 transition hover:bg-surface-100 hover:text-ink-900"
              title="로그아웃 / Logout"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">로그아웃</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
