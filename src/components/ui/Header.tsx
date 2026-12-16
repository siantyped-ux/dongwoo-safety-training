import { BookOpen, Globe, GraduationCap, Link2, LogOut, UserCog } from 'lucide-react';
import type { Employee } from '../../types';
import { LANG_OPTIONS, UI_TEXT, type QuizLang } from '../../utils/i18n';

interface HeaderProps {
  employee: Employee | null;
  isLive: boolean;
  viewMode: 'portal' | 'guide' | 'admin';
  lang: QuizLang;
  onChangeLang: (lang: QuizLang) => void;
  onOpenConnection: () => void;
  onToggleGuide: () => void;
  onToggleAdmin: () => void;
  onLogout: () => void;
  onGoHome: () => void;
}

export function Header({
  employee,
  isLive,
  viewMode,
  lang,
  onChangeLang,
  onOpenConnection,
  onToggleGuide,
  onToggleAdmin,
  onLogout,
  onGoHome,
}: HeaderProps) {
  const t = UI_TEXT[lang];

  return (
    <header className="sticky top-0 z-30 border-b border-surface-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6">
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2.5 text-left transition hover:opacity-85"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold leading-tight text-brand-900 sm:text-base">
              {t.portalTitle}
            </p>
            <p className="truncate text-[11px] text-ink-500">{t.portalSub}</p>
          </div>
        </button>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* 글로벌 외국어 선택 스위치 (한국어 / 中文 / বাংলা) */}
          <div
            className="inline-flex items-center rounded-lg border border-surface-200 bg-surface-50 p-0.5"
            aria-label="Language selector"
          >
            <Globe className="mx-1.5 hidden h-3.5 w-3.5 text-ink-400 sm:block" />
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLang(opt.code)}
                className={`rounded-md px-2 py-1 text-[11px] font-bold transition sm:px-2.5 sm:text-xs ${
                  lang === opt.code
                    ? 'bg-brand-700 text-white shadow-xs'
                    : 'text-ink-600 hover:text-ink-900'
                }`}
              >
                {opt.shortLabel}
              </button>
            ))}
          </div>

          {/* 사용방법 버튼 */}
          <button
            type="button"
            onClick={onToggleGuide}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
              viewMode === 'guide'
                ? 'border-brand-700 bg-brand-700 text-white'
                : 'border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>{viewMode === 'guide' ? t.homeBtn : t.guideBtn}</span>
          </button>

          {/* 구글 시트 연동 상태 */}
          <button
            type="button"
            onClick={onOpenConnection}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition sm:px-2.5 ${
              isLive
                ? 'border-safe-100 bg-safe-50 text-safe-700 hover:bg-safe-100'
                : 'border-warn-100 bg-warn-50 text-warn-700 hover:bg-warn-100'
            }`}
            title="구글 스프레드시트 연동 설정"
          >
            <Link2 className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{isLive ? t.liveBadge : t.demoBadge}</span>
            <span className="md:hidden">{isLive ? t.liveBadgeShort : t.demoBadgeShort}</span>
          </button>

          {/* 관리자 전환 */}
          <button
            type="button"
            onClick={onToggleAdmin}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
              viewMode === 'admin'
                ? 'border-brand-700 bg-brand-700 text-white'
                : 'border-surface-200 bg-white text-ink-700 hover:bg-surface-100'
            }`}
          >
            <UserCog className="h-3.5 w-3.5" />
            <span>{viewMode === 'admin' ? t.employeeViewBtn : t.adminBtn}</span>
          </button>

          {/* 로그아웃 */}
          {employee && viewMode !== 'admin' && (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1 rounded-lg border border-surface-200 bg-white px-2.5 py-1.5 text-xs font-medium text-ink-600 transition hover:bg-surface-100 hover:text-ink-900"
              title={t.logoutBtn}
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.logoutBtn}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
