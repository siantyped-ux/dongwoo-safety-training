import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Globe,
  Loader2,
  Lock,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { Course, QuizQuestion, QuizSubmitResult, TrainingRecord } from '../types';
import { LANG_OPTIONS, UI_TEXT, type QuizLang } from '../utils/i18n';

interface QuizPanelProps {
  course: Course;
  quizzes: QuizQuestion[];
  record: TrainingRecord | null;
  lang: QuizLang;
  onChangeLang: (lang: QuizLang) => void;
  onSubmitQuiz: (answers: number[]) => Promise<QuizSubmitResult>;
  onRequireRewatch: () => void;
  onBackToList: () => void;
}

function getLocalizedQuiz(q: QuizQuestion, lang: QuizLang) {
  const tr = q.translations?.[lang];
  if (tr && tr.question && tr.options?.length) {
    return tr;
  }
  return { question: q.question, options: q.options };
}

export function QuizPanel({
  course,
  quizzes,
  record,
  lang,
  onChangeLang,
  onSubmitQuiz,
  onRequireRewatch,
  onBackToList,
}: QuizPanelProps) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<QuizSubmitResult | null>(null);

  const t = UI_TEXT[lang];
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
          이 교육 과정은 별도 퀴즈 없이 영상 시청률 {course.minWatchRatio}% 이상 달성 후 전자서명을
          완료하면 이수 처리됩니다.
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
      setError(t.quizSelectAllError);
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
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-ink-900 sm:text-lg">
            <ClipboardCheck className="h-5 w-5 text-brand-600" />
            {t.quizTitle}
          </h2>
          <p className="mt-0.5 text-xs text-ink-500">
            {t.quizSummary(quizzes.length, Math.max(70, course.passScorePercent || 70))}
            {!quizAlreadyPassed && videoCompleted && (
              <span className="ml-2 font-semibold text-brand-700">
                · {t.quizRemainingAttempts(Math.max(0, 3 - (record?.quizAttempts || 0)), 3)}
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* 국가별 언어 선택 토글 (본인 국적 자동 선택 + 필요 시 전환 가능) */}
          <div className="inline-flex items-center rounded-xl border border-surface-200 bg-surface-50 p-1">
            <Globe className="mx-1.5 h-3.5 w-3.5 text-ink-400" />
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLang(opt.code)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  lang === opt.code
                    ? 'bg-brand-700 text-white shadow-xs'
                    : 'text-ink-600 hover:text-ink-900'
                }`}
              >
                {opt.code === 'ko' ? '한국어' : opt.code === 'zh' ? '中文' : 'বাংলা'}
              </button>
            ))}
          </div>

          {quizAlreadyPassed && (
            <span className="inline-flex items-center gap-1 rounded-full bg-safe-50 px-3 py-1 text-xs font-bold text-safe-700">
              <Award className="h-4 w-4" />
              {t.quizPassedBadge(record?.quizScore ?? 0, record?.quizTotal ?? quizzes.length)}
            </span>
          )}
        </div>
      </div>

      {/* 영상 미완료 시 잠금 상태 */}
      {!videoCompleted ? (
        <div className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-surface-200 bg-surface-50 px-5 py-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-200 text-ink-500">
            <Lock className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-bold text-ink-800">
            {t.quizLockedTitle(course.minWatchRatio)}
          </p>
          <p className="mt-1 text-xs text-ink-500">
            {t.quizLockedSub(record?.progressPercent ?? 0)}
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
                  ? t.quizPassHeadingSigned
                  : t.quizPassHeadingNextSign
                : t.quizFailHeading}
            </h3>
            <p className="mt-1 text-sm font-semibold">
              {t.quizScoreLine(
                result.correctCount,
                result.total,
                result.scorePercent,
                result.passScorePercent
              )}
            </p>
            {!result.passed && result.requireRewatch && (
              <p className="mt-2 rounded-xl bg-danger-50 px-3.5 py-2 text-xs font-bold text-danger-700">
                {t.quizRewatchNotice}
              </p>
            )}
            {!result.passed && !result.requireRewatch && typeof result.remainingAttempts === 'number' && (
              <p className="mt-1.5 text-xs font-semibold">
                {t.quizRemainingAttempts(result.remainingAttempts, result.maxAttempts || 3)}
              </p>
            )}
          </div>

          <div className="space-y-3">
            {quizzes.map((q, idx) => {
              const item = result.results[idx];
              const loc = getLocalizedQuiz(q, lang);
              const locExp = item?.explanations?.[lang] || item?.explanation || '';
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
                        Q{q.questionNo}. {loc.question}
                      </p>
                      <p className="mt-1 text-xs text-ink-600">
                        {t.myChoiceLabel}: {loc.options[(item?.selected || 1) - 1] || '-'}
                      </p>
                      {!item?.isCorrect && (
                        <p className="mt-0.5 text-xs font-semibold text-safe-700">
                          {t.correctAnswerLabel}: {loc.options[(item?.correctAnswer || 1) - 1] || '-'}
                        </p>
                      )}
                      {locExp && (
                        <p className="mt-1.5 rounded-lg bg-white/80 p-2 text-xs text-ink-600">
                          {t.explanationLabel}: {locExp}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            {!result.passed && result.requireRewatch ? (
              <button
                type="button"
                onClick={() => {
                  handleRetry();
                  onRequireRewatch();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-danger-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-danger-700"
              >
                <RotateCcw className="h-4 w-4" />
                {t.quizRewatchBtn}
              </button>
            ) : !result.passed ? (
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-1.5 rounded-xl bg-warn-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-warn-700"
              >
                <RotateCcw className="h-4 w-4" />
                {t.quizRetryBtn}
              </button>
            ) : null}
            <button
              type="button"
              onClick={onBackToList}
              className="rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-800"
            >
              {t.backToListBtn}
            </button>
          </div>
        </div>
      ) : (
        /* 퀴즈 문항 풀이 */
        <div className="mt-5 space-y-5">
          {quizzes.map((q, qIdx) => {
            const loc = getLocalizedQuiz(q, lang);
            return (
              <div
                key={q.questionNo}
                className="rounded-2xl border border-surface-200 bg-surface-50/60 p-4"
              >
                <p className="text-sm font-bold text-ink-900">
                  <span className="mr-1.5 inline-flex h-6 w-6 items-center justify-center rounded-lg bg-brand-700 text-xs text-white">
                    {q.questionNo}
                  </span>
                  {loc.question}
                </p>

                <div className="mt-3 space-y-2">
                  {loc.options.map((opt, oIdx) => {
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
            );
          })}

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
                <span>{t.quizSubmittingBtn}</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>{t.quizSubmitBtn}</span>
              </>
            )}
          </button>
        </div>
      )}
    </section>
  );
}
