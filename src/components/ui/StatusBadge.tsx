import type { CompletionStatus } from '../../types';
import { getStatusBadgeClasses } from '../../utils/format';
import { getLocalizedStatusLabel, type QuizLang } from '../../utils/i18n';

interface StatusBadgeProps {
  status: CompletionStatus;
  lang?: QuizLang;
}

export function StatusBadge({ status, lang = 'ko' }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClasses(
        status
      )}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === '이수완료'
            ? 'bg-safe-600'
            : status === '퀴즈대기'
              ? 'bg-warn-600'
              : status === '서명대기' || status === '진행중'
                ? 'bg-brand-600'
                : 'bg-ink-400'
        }`}
      />
      <span>{getLocalizedStatusLabel(status, lang)}</span>
    </span>
  );
}
