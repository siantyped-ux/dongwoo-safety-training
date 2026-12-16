import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileQuestion,
  PlayCircle,
  RefreshCw,
  Video,
} from 'lucide-react';
import type { CompletionStatus, Course, Employee } from '../types';
import { formatKoreanDuration } from '../utils/format';
import { getNextMonthlyTrainingSchedule } from '../utils/schedule';
import { StatusBadge } from './ui/StatusBadge';

interface CourseListViewProps {
  employee: Employee;
  courses: Course[];
  refreshing: boolean;
  onRefresh: () => void;
  onSelectCourse: (course: Course) => void;
}

export function CourseListView({
  employee,
  courses,
  refreshing,
  onRefresh,
  onSelectCourse,
}: CourseListViewProps) {
  const completedCount = courses.filter((c) => c.record?.status === '이수완료').length;
  const totalCount = courses.length;
  const overallRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const nextSchedule = getNextMonthlyTrainingSchedule();

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      {/* 직원 환영 & 요약 배너 */}
      <section className="rounded-3xl bg-brand-700 p-6 text-white shadow-sm sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium text-brand-200">
              {employee.department || '전사'} · {employee.position || '직원'} ({employee.empId}
              {employee.nationality ? ` · ${employee.nationality}` : ''})
            </p>
            <h1 className="mt-1 text-xl font-bold sm:text-2xl">
              {employee.name}님, 안녕하세요!
            </h1>
            <p className="mt-1 text-xs text-brand-100 sm:text-sm">
              {employee.nationality === '중국'
                ? '您好！每月最后一个周一 16:00~17:00 进行 Google Meet 实时安全教育，结束后请完成中文测验和电子签名。'
                : employee.nationality === '방글라데시'
                  ? 'স্বাগতম! প্রতি মাসের শেষ সোমবার বিকাল ৪:০০~৫:০০ Google Meet লাইভ নিরাপত্তা প্রশিক্ষণ শেষে বাংলা কুইজ ও স্বাক্ষর সম্পন্ন করুন।'
                  : '매월 마지막 주 월요일 오후 4시~5시 Google Meet 실시간 안전보건교육에 참석 후 확인 퀴즈와 전자서명을 완료해 주세요.'}
            </p>
          </div>

          <div className="flex items-center gap-4 rounded-2xl bg-white/10 px-5 py-3.5 backdrop-blur-xs">
            <div>
              <p className="text-xs text-brand-100">나의 이수 현황 / Completed</p>
              <p className="mt-0.5 text-2xl font-extrabold">
                {completedCount}{' '}
                <span className="text-sm font-medium text-brand-200">/ {totalCount}건</span>
              </p>
            </div>
            <div className="h-10 w-px bg-white/20" />
            <div className="text-right">
              <p className="text-xs text-brand-100">달성률</p>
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
                  정기 안전보건교육 일정: 매월 마지막 주 월요일 16:00 ~ 17:00
                </h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    nextSchedule.isToday
                      ? 'bg-safe-600 text-white'
                      : 'bg-brand-700 text-white'
                  }`}
                >
                  {nextSchedule.dDayText}
                </span>
              </div>
              <p className="mt-1 text-xs font-semibold text-ink-700">
                다음 예정일: {nextSchedule.displayKo} · Google Meet 비대면 실시간 화상교육 (카메라 ON 필수)
              </p>
              {employee.nationality === '중국' && (
                <p className="mt-0.5 text-xs text-ink-600">下次培训时间：{nextSchedule.displayZh}</p>
              )}
              {employee.nationality === '방글라데시' && (
                <p className="mt-0.5 text-xs text-ink-600">পরবর্তী প্রশিক্ষণ: {nextSchedule.displayBn}</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 교육 목록 헤더 */}
      <div className="mt-7 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-ink-900">수강 대상 안전보건교육</h2>
          <p className="text-xs text-ink-500">Assigned Safety Training Courses</p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 rounded-xl border border-surface-200 bg-white px-3.5 py-2 text-xs font-semibold text-ink-700 transition hover:bg-surface-100 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          새로고침
        </button>
      </div>

      {courses.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-surface-200 bg-white p-12 text-center text-sm text-ink-500">
          현재 등록된 활성 교육 과정이 없습니다.
        </div>
      ) : (
        <div
          className={`mt-4 grid gap-4 ${courses.length === 1 ? 'grid-cols-1' : 'sm:grid-cols-2'}`}
        >
          {courses.map((course) => {
            const status: CompletionStatus = course.record?.status ?? '미수강';
            const progress = course.record?.progressPercent ?? 0;
            const isCompleted = status === '이수완료';

            return (
              <article
                key={course.id}
                className="flex flex-col justify-between rounded-2xl border border-surface-200 bg-white p-5 shadow-xs transition hover:border-brand-200 hover:shadow-md sm:p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        course.videoType === 'meet'
                          ? 'bg-safe-50 text-safe-700'
                          : 'bg-surface-100 text-ink-600'
                      }`}
                    >
                      <Video className="h-3.5 w-3.5 text-brand-600" />
                      {course.category || '안전교육'} ·{' '}
                      {course.videoType === 'meet'
                        ? 'Google Meet 실시간'
                        : course.videoType === 'youtube'
                          ? 'YouTube'
                          : 'MP4'}
                    </span>
                    <StatusBadge status={status} showEnglish />
                  </div>

                  <h3 className="mt-3 text-base font-bold leading-snug text-ink-900 sm:text-lg">
                    {course.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-500 sm:text-sm">
                    {course.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-600">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-ink-400" />
                      {course.durationSeconds > 0
                        ? formatKoreanDuration(course.durationSeconds)
                        : '60분'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <FileQuestion className="h-3.5 w-3.5 text-ink-400" />
                      확인 퀴즈 {course.quizCount ?? 0}문항 (70점 통과)
                    </span>
                    {course.dueDate && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-ink-400" />
                        교육일 {course.dueDate}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-5 border-t border-surface-100 pt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-ink-500">
                      {course.videoType === 'meet' ? '실시간 화상교육 참석' : '영상 시청 진도율'}
                    </span>
                    <span className="font-bold text-ink-900">
                      {course.videoType === 'meet'
                        ? course.record?.videoCompleted
                          ? '참석완료'
                          : '미참석'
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
                      이수 완료: {course.record.completedAt}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => onSelectCourse(course)}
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
                        ? '이수 내역 확인 / Review'
                        : status === '서명대기'
                          ? '전자서명하고 최종 완료하기 / Sign Now'
                          : status === '퀴즈대기'
                            ? '퀴즈 풀기 / Take Quiz'
                            : course.videoType === 'meet'
                              ? 'Google Meet 입장 · 퀴즈 · 서명'
                              : progress > 0
                                ? '이어서 시청하기 / Resume'
                                : '교육 시작하기 / Start'}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
