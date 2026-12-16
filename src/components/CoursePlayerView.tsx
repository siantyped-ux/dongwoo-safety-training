import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Calendar, CheckCircle2, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import type { Course, Employee, QuizQuestion, TrainingRecord } from '../types';
import {
  getLocalizedCourseInfo,
  isAlwaysCourse,
  UI_TEXT,
  type QuizLang,
} from '../utils/i18n';
import { MeetSessionPanel } from './MeetSessionPanel';
import { QuizPanel } from './QuizPanel';
import { SignaturePanel } from './SignaturePanel';
import { StatusBadge } from './ui/StatusBadge';
import { VideoPlayer, type ProgressSnapshot } from './VideoPlayer';

interface CoursePlayerViewProps {
  employee: Employee;
  code: string;
  initialCourse: Course;
  lang: QuizLang;
  onChangeLang: (lang: QuizLang) => void;
  onBack: () => void;
  onRecordUpdated: (record: TrainingRecord) => void;
}

export function CoursePlayerView({
  employee,
  code,
  initialCourse,
  lang,
  onChangeLang,
  onBack,
  onRecordUpdated,
}: CoursePlayerViewProps) {
  const [course, setCourse] = useState<Course>(initialCourse);
  const [quizzes, setQuizzes] = useState<QuizQuestion[]>([]);
  const [record, setRecord] = useState<TrainingRecord | null>(initialCourse.record || null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState('');
  const [error, setError] = useState('');
  const [rewatchNonce, setRewatchNonce] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    void api
      .getCourseDetail(code, initialCourse.id)
      .then((res) => {
        if (!active) return;
        setCourse(res.course);
        setQuizzes(res.quizzes);
        setRecord(res.record);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : '교육 상세 정보를 불러오지 못했습니다.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [code, initialCourse.id]);

  const handleSaveProgress = useCallback(
    async (snapshot: ProgressSnapshot) => {
      setSaving(true);
      try {
        const updated = await api.saveProgress({
          code,
          courseId: course.id,
          watchedSeconds: snapshot.watchedSeconds,
          maxReachedSeconds: snapshot.maxReachedSeconds,
          durationSeconds: snapshot.durationSeconds,
        });
        setRecord(updated);
        onRecordUpdated(updated);
        const now = new Date();
        setLastSavedAt(
          `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(
            2,
            '0'
          )}:${String(now.getSeconds()).padStart(2, '0')}`
        );
      } catch {
        // 주기적 저장 실패는 다음 주기에 재시도
      } finally {
        setSaving(false);
      }
    },
    [code, course.id, onRecordUpdated]
  );

  const handleJoinMeet = useCallback(async () => {
    setSaving(true);
    try {
      const updated = await api.saveProgress({
        code,
        courseId: course.id,
        watchedSeconds: 0,
        maxReachedSeconds: 0,
        durationSeconds: course.durationSeconds || 3600,
        meetCompleted: false,
      });
      setRecord(updated);
      onRecordUpdated(updated);
    } catch {
      // ignore transient error
    } finally {
      setSaving(false);
    }
  }, [code, course.id, course.durationSeconds, onRecordUpdated]);

  const handleCompleteMeet = useCallback(async () => {
    setSaving(true);
    try {
      const updated = await api.saveProgress({
        code,
        courseId: course.id,
        watchedSeconds: course.durationSeconds || 3600,
        maxReachedSeconds: course.durationSeconds || 3600,
        durationSeconds: course.durationSeconds || 3600,
        meetCompleted: true,
      });
      setRecord(updated);
      onRecordUpdated(updated);
    } finally {
      setSaving(false);
    }
  }, [code, course.id, course.durationSeconds, onRecordUpdated]);

  const handleSubmitQuiz = async (answers: number[]) => {
    const res = await api.submitQuiz({
      code,
      courseId: course.id,
      answers,
    });
    setRecord(res.record);
    onRecordUpdated(res.record);
    return res.quizResult;
  };

  const handleSubmitSignature = async (signatureDataUrl: string) => {
    const updated = await api.submitSignature({
      code,
      courseId: course.id,
      signatureDataUrl,
    });
    setRecord(updated);
    onRecordUpdated(updated);
  };

  const step1Done = Boolean(record?.videoCompleted);
  const step2Done = quizzes.length === 0 ? step1Done : Boolean(record?.quizPassed);
  const step3Done = Boolean(record?.signatureCompleted);
  const t = UI_TEXT[lang];
  const courseInfo = getLocalizedCourseInfo(course, lang);
  const always = isAlwaysCourse(course);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl border border-surface-200 bg-white px-3.5 py-2 text-xs font-semibold text-ink-700 transition hover:bg-surface-100"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.backBtn}
        </button>

        <div className="flex items-center gap-2 text-xs text-ink-500">
          <span>
            <strong className="text-ink-800">{employee.name}</strong> ({employee.empId}
            {employee.nationality ? ` · ${employee.nationality}` : ''})
          </span>
          <StatusBadge status={record?.status ?? '미수강'} lang={lang} />
        </div>
      </div>

      {/* 교육 헤더 */}
      <div className="mt-4 rounded-2xl border border-surface-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-500">
          <span
            className={`rounded-md px-2 py-0.5 font-semibold ${
              always ? 'bg-safe-50 text-safe-700' : 'bg-brand-50 text-brand-700'
            }`}
          >
            {courseInfo.category}
          </span>
          {always ? (
            <span className="inline-flex items-center gap-1 font-medium text-safe-700">
              <Calendar className="h-3.5 w-3.5" />
              {t.alwaysAvailableLabel}
            </span>
          ) : (
            course.dueDate && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {t.dueDateLabel}: {course.dueDate}
              </span>
            )
          )}
        </div>
        <h1 className="mt-2 text-lg font-bold text-ink-900 sm:text-xl">{courseInfo.title}</h1>
        {courseInfo.description && (
          <p className="mt-1 text-xs leading-relaxed text-ink-600 sm:text-sm">
            {courseInfo.description}
          </p>
        )}
      </div>

      {/* 3단계 이수 증빙 진행 바 */}
      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          {
            num: 1,
            title: course.videoType === 'meet' ? t.meetStepLabel : t.step1,
            sub: course.videoType === 'meet' ? 'Google Meet' : 'Video',
            done: step1Done,
          },
          { num: 2, title: t.step2, sub: 'Quiz', done: step2Done },
          { num: 3, title: t.step3, sub: 'Sign', done: step3Done },
        ].map((step) => (
          <div
            key={step.num}
            className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs ${
              step.done
                ? 'border-safe-100 bg-safe-50 text-safe-700'
                : 'border-surface-200 bg-white text-ink-600'
            }`}
          >
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                step.done ? 'bg-safe-600 text-white' : 'bg-surface-100 text-ink-600'
              }`}
            >
              {step.done ? <CheckCircle2 className="h-3.5 w-3.5" /> : step.num}
            </span>
            <div className="min-w-0">
              <p className="truncate font-bold">{step.title}</p>
              <p className="truncate text-[11px] opacity-75">{step.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="mt-6 flex items-center justify-center gap-2 rounded-2xl border border-surface-200 bg-white p-14 text-sm text-ink-500">
          <Loader2 className="h-5 w-5 animate-spin text-brand-600" />
          {t.loadingCourse}
        </div>
      ) : error ? (
        <div className="mt-6 rounded-2xl border border-danger-600/20 bg-danger-50 p-6 text-center text-sm text-danger-700">
          {error}
        </div>
      ) : (
        <div className="mt-5 space-y-6">
          {course.videoType === 'meet' ? (
            <MeetSessionPanel
              course={course}
              record={record}
              lang={lang}
              saving={saving}
              onJoinMeet={handleJoinMeet}
              onCompleteMeet={handleCompleteMeet}
            />
          ) : (
            <VideoPlayer
              key={`${course.id}-${rewatchNonce}`}
              course={course}
              record={record}
              lang={lang}
              saving={saving}
              lastSavedAt={lastSavedAt}
              onSaveProgress={handleSaveProgress}
            />
          )}

          <QuizPanel
            course={course}
            quizzes={quizzes}
            record={record}
            lang={lang}
            onChangeLang={onChangeLang}
            onSubmitQuiz={handleSubmitQuiz}
            onRequireRewatch={() => {
              setRewatchNonce((n) => n + 1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToList={onBack}
          />

          <SignaturePanel
            employee={employee}
            hasQuiz={quizzes.length > 0}
            record={record}
            lang={lang}
            onSubmitSignature={handleSubmitSignature}
            onBackToList={onBack}
          />
        </div>
      )}
    </div>
  );
}
