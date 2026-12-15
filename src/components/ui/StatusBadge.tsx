import type { CompletionStatus } from '../../types';
import { getStatusBadgeClasses, getStatusLabelEn } from '../../utils/format';

interface StatusBadgeProps {
  status: CompletionStatus;
  showEnglish?: boolean;
}

export function StatusBadge({ status, showEnglish = false }: StatusBadgeProps) {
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
      <span>{status}</span>
      {showEnglish && <span className="opacity-75">({getStatusLabelEn(status)})</span>}
    </span>
  );
}
