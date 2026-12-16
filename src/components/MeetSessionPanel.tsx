import { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ExternalLink,
  Loader2,
  ShieldAlert,
  Video,
} from 'lucide-react';
import type { Course, TrainingRecord } from '../types';
import { UI_TEXT, type QuizLang } from '../utils/i18n';

interface MeetSessionPanelProps {
  course: Course;
  record: TrainingRecord | null;
  lang: QuizLang;
  saving: boolean;
  onJoinMeet: () => Promise<void>;
  onCompleteMeet: () => Promise<void>;
}

export function MeetSessionPanel({
  course,
  record,
  lang,
  saving,
  onJoinMeet,
  onCompleteMeet,
}: MeetSessionPanelProps) {
  const t = UI_TEXT[lang];
  const alreadyCompleted = Boolean(record?.videoCompleted);
  const [checkedSafety, setCheckedSafety] = useState(alreadyCompleted);
  const [joined, setJoined] = useState(Boolean(record?.firstAccessAt));
  const [error, setError] = useState('');

  const handleOpenMeet = async () => {
    if (!checkedSafety) {
      setError('먼저 안전한 장소 · 카메라 ON 참여 확인에 체크해 주세요.');
      return;
    }
    setError('');
    setJoined(true);
    window.open(course.videoUrl, '_blank', 'noopener,noreferrer');
    await onJoinMeet();
  };

  const handleCompleteAttendance = async () => {
    if (!checkedSafety) {
      setError('먼저 안전한 장소 · 카메라 ON 참여 확인에 체크해 주세요.');
      return;
    }
    setError('');
    await onCompleteMeet();
  };

  return (
    <section className="rounded-2xl border border-brand-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-safe-50 px-3 py-1 text-xs font-bold text-safe-700">
            <Video className="h-3.5 w-3.5" />
            Google Meet LIVE · 법정 비대면 실시간 교육
          </span>
          <h2 className="mt-2 text-lg font-bold text-ink-900">{t.meetTitle}</h2>
        </div>

        {alreadyCompleted && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-safe-50 px-3 py-1 text-xs font-bold text-safe-700">
            <CheckCircle2 className="h-4 w-4" />
            참석 확인됨
          </span>
        )}
      </div>

      {/* 비대면 실시간 교육 필수 수칙 안내 */}
      <div className="mt-4 rounded-2xl border border-warn-100 bg-warn-50/70 p-4">
        <div className="flex items-center gap-2 text-xs font-bold text-warn-700">
          <Camera className="h-4 w-4 shrink-0" />
          <span>비대면 실시간 교육 수료 인정 필수 수칙 (카메라 ON · 이동/작업 중 금지)</span>
        </div>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-ink-700">
          {t.meetRules.map((rule, i) => (
            <li key={i}>{rule}</li>
          ))}
        </ul>
      </div>

      {/* 안전 장소 · 카메라 ON 동의 체크 */}
      <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl border border-surface-200 bg-surface-50 p-3.5 text-xs text-ink-800">
        <input
          type="checkbox"
          checked={checkedSafety}
          onChange={(e) => {
            setCheckedSafety(e.target.checked);
            setError('');
          }}
          className="mt-0.5 h-4 w-4 accent-brand-700"
        />
        <span className="font-semibold leading-relaxed">{t.meetSafetyCheck}</span>
      </label>

      {error && (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-danger-600/20 bg-danger-50 px-3.5 py-2.5 text-xs font-semibold text-danger-700">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 액션 버튼 영역 */}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => void handleOpenMeet()}
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 text-sm font-bold text-white shadow-sm transition hover:bg-brand-800"
        >
          <Video className="h-4 w-4" />
          <span>{t.meetJoinBtn}</span>
          <ExternalLink className="h-4 w-4" />
        </button>

        {alreadyCompleted ? (
          <div className="flex h-12 items-center justify-center gap-2 rounded-xl border border-safe-100 bg-safe-50 px-4 text-xs font-bold text-safe-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span className="truncate">{t.meetCompletedBadge}</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => void handleCompleteAttendance()}
            disabled={saving}
            className={`flex h-12 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold text-white shadow-sm transition disabled:opacity-50 ${
              joined ? 'bg-safe-600 hover:bg-safe-700' : 'bg-ink-600 hover:bg-ink-700'
            }`}
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            <span>{t.meetCompleteBtn}</span>
          </button>
        )}
      </div>

      {!alreadyCompleted && (
        <p className="mt-3 text-center text-xs text-ink-500">
          {t.meetJoinedHint}
          {record?.firstAccessAt && (
            <span className="ml-2 font-semibold text-brand-700">
              (입장 기록: {record.firstAccessAt})
            </span>
          )}
        </p>
      )}
    </section>
  );
}
