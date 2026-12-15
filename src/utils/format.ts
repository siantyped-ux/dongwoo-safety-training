import type { CompletionStatus } from '../types';

export function formatSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds || 0));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;

  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatKoreanDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs}초`;
  if (secs === 0) return `${mins}분`;
  return `${mins}분 ${secs}초`;
}

export function extractYouTubeId(urlOrId: string): string | null {
  const trimmed = (urlOrId || '').trim();
  if (!trimmed) return null;

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return id && id.length === 11 ? id : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const v = parsed.searchParams.get('v');
      if (v && v.length === 11) return v;
      const parts = parsed.pathname.split('/').filter(Boolean);
      const embedIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts' || p === 'live');
      if (embedIdx !== -1 && parts[embedIdx + 1]?.length === 11) {
        return parts[embedIdx + 1];
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function normalizeEmployeeCode(raw: string): string {
  const cleaned = raw.replace(/\D/g, '').slice(0, 4);
  return cleaned;
}

export function getStatusLabelEn(status: CompletionStatus): string {
  switch (status) {
    case '이수완료':
      return 'Completed';
    case '서명대기':
      return 'Sign Required';
    case '퀴즈대기':
      return 'Quiz Ready';
    case '진행중':
      return 'In Progress';
    default:
      return 'Not Started';
  }
}

export function getStatusBadgeClasses(status: CompletionStatus): string {
  switch (status) {
    case '이수완료':
      return 'bg-safe-50 text-safe-700 border-safe-100';
    case '서명대기':
      return 'bg-brand-50 text-brand-700 border-brand-200';
    case '퀴즈대기':
      return 'bg-warn-50 text-warn-700 border-warn-100';
    case '진행중':
      return 'bg-brand-50 text-brand-700 border-brand-200';
    default:
      return 'bg-surface-100 text-ink-600 border-surface-200';
  }
}
