import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileQuestion,
  PlayCircle,
  PlaySquare,
  RefreshCw,
  Video,
} from 'lucide-react';
import type { CompletionStatus, Course, Employee } from '../types';
import { formatKoreanDuration } from '../utils/format';
import {
  getLocalizedCourseInfo,
  isAlwaysCourse,
  UI_TEXT,
  type QuizLang,
} from '../utils/i18n';
import { getNextMonthlyTrainingSchedule } from '../utils/schedule';
import { StatusBadge } from './ui/StatusBadge';

interface CourseListViewProps {
  employee: Employee;
  courses: Course[];
  lang: QuizLang;
  refreshing: boolean;
  onRefresh: () => void;
  onSelectCourse: (course: Course) => void;
}

function CourseCard({
  course,
  lang,
  onSelect,
}: {
  course: Course;
  lang: QuizLang;
  onSelect: (course: Course) => void;
}) {
  const t = UI_TEXT[lang];
  const info = getLocalizedCourseInfo(course, lang);
  const status: CompletionStatus = course.record?.status ?? '미수강';
  const progress = course.record?.progressPercent ?? 0;
  const isCompleted = status === '이수완료';
  const isAlways = isAlwaysCourse(course);

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-surface-200 bg-white p-5 shadow-xs transition hover:border-brand-200 hover:shadow-md sm:p-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
              course.videoType === 'meet'
                ? 'bg-brand-50 text-brand-700'
                : 'bg-safe-50 text-safe-700'
            }`}
          >
            <Video className="h-3.5 w-3.5" />
            {info.category} ·{' '}
            {course.videoType === 'meet' ? t.badgeMeetLive : t.badgeAlwaysVideo}
          </span>
          <StatusBadge status={status} lang={lang} />
        </div>

        <h3 className="mt-3 text-base font-bold leading-snug text-ink-900 sm:text-lg">
          {info.title}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-500 sm:text-sm">
          {info.description}
        </p>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-600">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-ink-400" />
            {course.durationSeconds > 0 ? formatKoreanDuration(course.durationSeconds) : '60분'}
          </span>
          <span className="inline-flex items-center gap-1">
            <FileQuestion className="h-3.5 w-3.5 text-ink-400" />
            {t.quizMeta(course.quizCount ?? 0)}
          </span>
          {isAlways ? (
            <span className="inline-flex items-center gap-1 font-medium text-safe-700">
              <Calendar className="h-3.5 w-3.5" />
              {t.alwaysAvailableLabel}
            </span>
          ) : (
            course.dueDate && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-ink-400" />
                {t.dueDateLabel} {course.dueDate}
              </span>
            )
          )}
        </div>
      </div>

      <div className="mt-5 border-t border-surface-100 pt-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-ink-500">
            {course.videoType === 'meet' ? t.meetAttendanceLabel : t.watchProgressLabel}
          </span>
          <span className="font-bold text-ink-900">
            {course.videoType === 'meet'
              ? course.record?.videoCompleted
                ? t.attendedText
                : t.notAttendedText
              : `${progress}%`}
          </span>
        </div>
        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-surface-100">
          <div
            className={`h-full rounded-full transition-all ${
              isCompleted ? 'bg-safe-600' : 'bg-brand-600'
            }`}
            style={{ width: `${Math.min(100, progress)}%` }}
          />
        </div>

        {course.record?.completedAt && (
          <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-safe-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {t.completedAtLabel}: {course.record.completedAt}
          </p>
        )}

        <button
          type="button"
          onClick={() => onSelect(course)}
          className={`mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-bold transition ${
            isCompleted
              ? 'border border-safe-100 bg-safe-50 text-safe-700 hover:bg-safe-100'
              : status === '서명대기'
                ? 'bg-safe-600 text-white hover:bg-safe-700'
                : status === '퀴즈대기'
                  ? 'bg-warn-600 text-white hover:bg-warn-700'
                  : 'bg-brand-700 text-white hover:bg-brand-800'
          }`}
        >
          <PlayCircle className="h-4 w-4" />
          <span>
            {isCompleted
              ? t.btnReview
              : status === '서명대기'
                ? t.btnSignNow
                : status === '퀴즈대기'
                  ? t.btnTakeQuiz
                  : course.videoType === 'meet'
                    ? t.btnJoinMeet
                    : progress > 0
                      ? t.btnResume
                      : t.btnStart}
          </span>
        </button>
      </div>
    </article>
  );
}

export function CourseListView({
  employee,
  courses,
  lang,
  refreshing,
  onRefresh,
  onSelectCourse,
}: CourseListViewProps) {
  const t = UI_TEXT[lang];
  const completedCount = courses.filter((c) => c.record?.status === '이수완료').length;
  const totalCount = courses.length;
  const overallRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const nextSchedule = getNextMonthlyTrainingSchedule();

  const regularCourses = courses.filter((c) => !isAlwaysCourse(c));
  const alwaysCourses = courses.filter((c) => isAlwaysCourse(c));
  const alwaysCompleted = alwaysCourses.filter((c) => c.record?.status === '이수완료').length;

  const nextDateText =
    lang === 'zh'
      ? nextSchedule.displayZh
      : lang === 'bn'
        ? nextSchedule.displayBn
        : nextSchedule.displayKo;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      {/* 직원 환영 & 전체 이수 요약 배너 */}
      <section className="rounded-3xl bg-brand-700 p-6 text-white shadow-sm sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium text-brand-200">
              {employee.department || '전사'} · {employee.position || '직원'} ({employee.empId}
              {employee.nationality ? ` · ${employee.nationality}` : ''})
            </p>
            <h1 className="mt-1 text-xl font-bold sm:text-2xl">
              {t.welcomeTitle(employee.name)}
            </h1>
            <p className="mt-1 text-xs text-brand-100 sm:text-sm">{t.welcomeSub}</p>
          </div>

          <div className="flex items-center gap-4 rounded-2xl bg-white/10 px-5 py-3.5 backdrop-blur-xs">
            <div>
              <p className="text-xs text-brand-100">{t.myProgressLabel}</p>
              <p className="mt-0.5 text-2xl font-extrabold">
                {completedCount}{' '}
                <span className="text-sm font-medium text-brand-200">
                  / {totalCount}
                  {t.countUnit}
                </span>
              </p>
            </div>
            <div className="h-10 w-px bg-white/20" />
            <div className="text-right">
              <p className="text-xs text-brand-100">{t.completionRateLabel}</p>
              <p className="mt-0.5 text-2xl font-extrabold text-safe-100">{overallRate}%</p>
            </div>
          </div>
        </div>
      </section>

      {/* 매월 마지막 주 월요일 정기 교육 일정 배너 */}
      <section className="mt-5 rounded-2xl border border-brand-200 bg-brand-50/70 p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-white">
              <CalendarClock className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold text-brand-900 sm:text-base">
                  {t.regularBannerTitle}
                </h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    nextSchedule.isToday ? 'bg-safe-600 text-white' : 'bg-brand-700 text-white'
                  }`}
                >
                  {nextSchedule.dDayText}
                </span>
              </div>
              <p className="mt-1 text-xs font-semibold text-ink-700">
                {t.regularBannerSub(nextDateText)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-brand-200 bg-white px-3.5 py-2 text-xs font-semibold text-brand-700 transition hover:bg-brand-100 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            {t.refreshBtn}
          </button>
        </div>
      </section>

      {courses.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-surface-200 bg-white p-12 text-center text-sm text-ink-500">
          {t.emptyCourses}
        </div>
      ) : (
        <div className="mt-7 space-y-8">
          {/* 파트 1: 정기 안전보건교육 (Google Meet) */}
          {regularCourses.length > 0 && (
            <section>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-bold text-ink-900">
                    <Video className="h-5 w-5 text-brand-700" />
                    {t.part1Title}
                  </h2>
                  <p className="mt-0.5 text-xs text-ink-500">{t.part1Sub}</p>
                </div>
              </div>

              <div
                className={`mt-4 grid gap-4 ${
                  regularCourses.length === 1 ? 'grid-cols-1' : 'sm:grid-cols-2'
                }`}
              >
                {regularCourses.map((course) => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    lang={lang}
                    onSelect={onSelectCourse}
                  />
                ))}
              </div>
            </section>
          )}

          {/* 파트 2: 상시 법정의무교육 (총 1시간 · 4과목) */}
          {alwaysCourses.length > 0 && (
            <section>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-bold text-ink-900">
                    <PlaySquare className="h-5 w-5 text-safe-600" />
                    {t.part2Title}
                  </h2>
                  <p className="mt-0.5 text-xs text-ink-500">{t.part2Sub}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-safe-100 bg-safe-50 px-3 py-1 text-xs font-bold text-safe-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {t.part2TotalBadge(alwaysCompleted, alwaysCourses.length)}
                </span>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {alwaysCourses.map((course) => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    lang={lang}
                    onSelect={onSelectCourse}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
