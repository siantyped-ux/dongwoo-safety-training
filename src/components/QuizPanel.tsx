import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  Lock,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { Course, QuizQuestion, QuizSubmitResult, TrainingRecord } from '../types';

interface QuizPanelProps {
  course: Course;
  quizzes: QuizQuestion[];
  record: TrainingRecord | null;
  onSubmitQuiz: (answers: number[]) => Promise<QuizSubmitResult>;
  onBackToList: () => void;
}

export function QuizPanel({
  course,
  quizzes,
  record,
  onSubmitQuiz,
  onBackToList,
}: QuizPanelProps) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<QuizSubmitResult | null>(null);

  const videoCompleted = Boolean(record?.videoCompleted);
  const quizAlreadyPassed = Boolean(record?.quizPassed);

  if (quizzes.length === 0) {
    return (
      <div className="rounded-2xl border border-surface-200 bg-white p-5 shadow-xs">
        <h2 className="flex items-center gap-2 text-base font-bold text-ink-900">
          <ClipboardCheck className="h-5 w-5 text-brand-600" />
          이수 확인 안내
        </h2>
        <p className="mt-2 text-sm text-ink-600">
          이 교육 과정은 별도 퀴즈 없이 영상 시청률 {course.minWatchRatio}% 이상 달성 시 자동
          이수 완료됩니다.
        </p>
      </div>
    );
  }

  const handleSelect = (idx: number, optionIndex: number) => {
    setError('');
    setAnswers((prev) => ({ ...prev, [idx]: optionIndex }));
  };

  const handleSubmit = async () => {
    const answerList = quizzes.map((_, idx) => answers[idx] || 0);
    if (answerList.some((v) => v === 0)) {
      setError('모든 문항의 정답을 선택해 주세요. (Please answer all questions.)');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await onSubmitQuiz(answerList);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : '퀴즈 제출에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    setResult(null);
    setAnswers({});
    setError('');
  };

  return (
    <section className="rounded-2xl border border-surface-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-ink-900 sm:text-lg">
            <ClipboardCheck className="h-5 w-5 text-brand-600" />
            이수 확인 퀴즈 / Comprehension Quiz
          </h2>
          <p className="mt-0.5 text-xs text-ink-500">
            총 {quizzes.length}문항 · {course.passScorePercent}% 이상 정답 시 최종 이수 완료
          </p>
        </div>

        {quizAlreadyPassed && (
          <span className="inline-flex items-center gap-1 rounded-full bg-safe-50 px-3 py-1 text-xs font-bold text-safe-700">
            <Award className="h-4 w-4" />
            퀴즈 통과 ({record?.quizScore}/{record?.quizTotal})
          </span>
        )}
      </div>

      {/* 영상 미완료 시 잠금 상태 */}
      {!videoCompleted ? (
        <div className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-surface-200 bg-surface-50 px-5 py-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-200 text-ink-500">
            <Lock className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-bold text-ink-800">
            영상을 {course.minWatchRatio}% 이상 시청하면 퀴즈가 열립니다
          </p>
          <p className="mt-1 text-xs text-ink-500">
            Watch at least {course.minWatchRatio}% of the video to unlock the quiz. (현재{' '}
            {record?.progressPercent ?? 0}%)
          </p>
        </div>
      ) : result ? (
        /* 채점 결과 화면 */
        <div className="mt-5 space-y-4">
          <div
            className={`rounded-2xl border p-5 text-center ${
              result.passed
                ? 'border-safe-100 bg-safe-50 text-safe-700'
                : 'border-warn-100 bg-warn-50 text-warn-700'
            }`}
          >
            {result.passed ? (
              <Award className="mx-auto h-10 w-10 text-safe-600" />
            ) : (
              <XCircle className="mx-auto h-10 w-10 text-warn-600" />
            )}
            <h3 className="mt-2 text-lg font-bold">
              {result.passed
                ? record?.signatureCompleted
                  ? '축하합니다! 안전교육 이수가 완료되었습니다.'
                  : '퀴즈를 통과했습니다! 아래 전자서명을 완료해 주세요.'
                : '아쉽습니다. 통과 기준에 미달하여 다시 풀어주세요.'}
            </h3>
            <p className="mt-1 text-sm font-semibold">
              점수: {result.correctCount} / {result.total}문항 ({result.scorePercent}% · 통과 기준{' '}
              {result.passScorePercent}%)
            </p>
            {record?.completedAt && result.passed && (
              <p className="mt-1 text-xs opacity-80">이수 기록 시각: {record.completedAt}</p>
            )}
          </div>

          <div className="space-y-3">
            {quizzes.map((q, idx) => {
              const item = result.results[idx];
              return (
                <div
                  key={q.questionNo}
                  className={`rounded-xl border p-4 text-sm ${
                    item?.isCorrect
                      ? 'border-safe-100 bg-safe-50/40'
                      : 'border-danger-600/20 bg-danger-50/40'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {item?.isCorrect ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-safe-600" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger-600" />
                    )}
                    <div className="flex-1">
                      <p className="font-semibold text-ink-900">
                        Q{q.questionNo}. {q.question}
                      </p>
                      <p className="mt-1 text-xs text-ink-600">
                        내 선택: {q.options[(item?.selected || 1) - 1] || '-'}
                      </p>
                      {!item?.isCorrect && (
                        <p className="mt-0.5 text-xs font-semibold text-safe-700">
                          정답: {q.options[(item?.correctAnswer || 1) - 1] || '-'}
                        </p>
                      )}
                      {item?.explanation && (
                        <p className="mt-1.5 rounded-lg bg-white/80 p-2 text-xs text-ink-600">
                          해설: {item.explanation}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            {!result.passed && (
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-1.5 rounded-xl bg-warn-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-warn-700"
              >
                <RotateCcw className="h-4 w-4" />
                퀴즈 다시 풀기 / Retry
              </button>
            )}
            <button
              type="button"
              onClick={onBackToList}
              className="rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-800"
            >
              교육 목록으로 돌아가기
            </button>
          </div>
        </div>
      ) : (
        /* 퀴즈 문항 풀이 */
        <div className="mt-5 space-y-5">
          {quizzes.map((q, qIdx) => (
            <div
              key={q.questionNo}
              className="rounded-2xl border border-surface-200 bg-surface-50/60 p-4"
            >
              <p className="text-sm font-bold text-ink-900">
                <span className="mr-1.5 inline-flex h-6 w-6 items-center justify-center rounded-lg bg-brand-700 text-xs text-white">
                  {q.questionNo}
                </span>
                {q.question}
              </p>

              <div className="mt-3 space-y-2">
                {q.options.map((opt, oIdx) => {
                  const optionNum = oIdx + 1;
                  const checked = answers[qIdx] === optionNum;
                  return (
                    <label
                      key={optionNum}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition ${
                        checked
                          ? 'border-brand-500 bg-brand-50 font-semibold text-brand-900'
                          : 'border-surface-200 bg-white text-ink-700 hover:border-brand-200'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`quiz-${q.questionNo}`}
                        value={optionNum}
                        checked={checked}
                        onChange={() => handleSelect(qIdx, optionNum)}
                        className="h-4 w-4 accent-brand-600"
                      />
                      <span>{opt}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}

          {error && (
            <div className="rounded-xl border border-danger-600/20 bg-danger-50 px-4 py-2.5 text-xs font-semibold text-danger-700">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-safe-600 text-sm font-bold text-white shadow-sm transition hover:bg-safe-700 disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>채점 및 이수 기록 저장 중...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>퀴즈 제출하기 / Submit Quiz</span>
              </>
            )}
          </button>
        </div>
      )}
    </section>
  );
}
