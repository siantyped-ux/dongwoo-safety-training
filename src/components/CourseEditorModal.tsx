import { useState, type FormEvent } from 'react';
import { ExternalLink, Loader2, Plus, Trash2, Video, X } from 'lucide-react';
import type { Course, VideoType } from '../types';
import { getNextMonthlyTrainingSchedule } from '../utils/schedule';

interface EditableQuiz {
  question: string;
  options: [string, string, string, string];
  answerIndex: number;
  explanation: string;
}

interface CourseEditorModalProps {
  course: Course | null;
  onClose: () => void;
  onSave: (
    course: Partial<Course>,
    quizzes: Array<{
      question: string;
      options: string[];
      answerIndex: number;
      explanation: string;
    }>
  ) => Promise<void>;
}

function emptyQuiz(): EditableQuiz {
  return {
    question: '',
    options: ['', '', '', ''],
    answerIndex: 1,
    explanation: '',
  };
}

export function CourseEditorModal({ course, onClose, onSave }: CourseEditorModalProps) {
  const defaultSchedule = getNextMonthlyTrainingSchedule();
  const [title, setTitle] = useState(course?.title || '');
  const [category, setCategory] = useState(course?.category || '비대면실시간교육');
  const [description, setDescription] = useState(course?.description || '');
  const [videoType, setVideoType] = useState<VideoType>(course?.videoType || 'meet');
  const [videoUrl, setVideoUrl] = useState(course?.videoUrl || '');
  const [durationSeconds, setDurationSeconds] = useState(String(course?.durationSeconds || 3600));
  const [minWatchRatio, setMinWatchRatio] = useState(String(course?.minWatchRatio || 100));
  const [passScorePercent, setPassScorePercent] = useState(
    String(course?.passScorePercent || 70)
  );
  const [dueDate, setDueDate] = useState(course?.dueDate || defaultSchedule.dateIso);
  const [quizzes, setQuizzes] = useState<EditableQuiz[]>(() => {
    if (course?.quizzes && course.quizzes.length > 0) {
      return course.quizzes.map((q) => ({
        question: q.question,
        options: [
          q.options[0] || '',
          q.options[1] || '',
          q.options[2] || '',
          q.options[3] || '',
        ],
        answerIndex: q.answerIndex || 1,
        explanation: q.explanation || '',
      }));
    }
    return [emptyQuiz(), emptyQuiz()];
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !videoUrl.trim()) {
      setError('교육명과 영상 URL은 필수입니다.');
      return;
    }

    const validQuizzes = quizzes
      .filter((q) => q.question.trim() !== '')
      .map((q) => ({
        question: q.question.trim(),
        options: q.options.filter((o) => o.trim() !== ''),
        answerIndex: q.answerIndex,
        explanation: q.explanation.trim(),
      }));

    if (validQuizzes.some((q) => q.options.length < 2)) {
      setError('퀴즈 문항마다 최소 2개 이상의 보기를 입력해 주세요.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSave(
        {
          id: course?.id,
          title: title.trim(),
          category: category.trim(),
          description: description.trim(),
          videoType,
          videoUrl: videoUrl.trim(),
          durationSeconds: Math.max(0, Number(durationSeconds) || 0),
          minWatchRatio: Math.min(100, Math.max(10, Number(minWatchRatio) || 90)),
          passScorePercent: Math.min(100, Math.max(1, Number(passScorePercent) || 60)),
          dueDate,
          active: course ? course.active !== false : true,
        },
        validQuizzes
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-900/50 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-surface-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-surface-200 px-6 py-4">
          <h2 className="text-lg font-bold text-ink-900">
            {course ? '교육 과정 및 퀴즈 수정' : '새 안전교육 과정 등록'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-400 hover:bg-surface-100 hover:text-ink-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-ink-700">교육명 *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="예: [매월 정기] 마지막 주 월요일 16:00~17:00 안전보건교육 (Google Meet)"
                className="mt-1 w-full rounded-xl border border-surface-200 px-3.5 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700">교육 분류</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="정기안전교육 / 소방안전 등"
                className="mt-1 w-full rounded-xl border border-surface-200 px-3.5 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700">교육 기한</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-surface-200 px-3.5 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700">교육 유형 *</label>
              <select
                value={videoType}
                onChange={(e) => {
                  const next = e.target.value as VideoType;
                  setVideoType(next);
                  if (next === 'meet' && (!durationSeconds || durationSeconds === '300')) {
                    setDurationSeconds('3600');
                  }
                }}
                className="mt-1 w-full rounded-xl border border-surface-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-brand-500"
              >
                <option value="meet">Google Meet 비대면 실시간 화상교육 (법정 인정 추천)</option>
                <option value="youtube">YouTube (공개 / 일부공개 링크)</option>
                <option value="mp4">직접 MP4 파일 URL</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700">
                {videoType === 'meet'
                  ? '교육 인정 시간(초, 1시간=3600)'
                  : '영상 길이(초, 0 입력 시 자동감지)'}
              </label>
              <input
                type="number"
                min={0}
                value={durationSeconds}
                onChange={(e) => setDurationSeconds(e.target.value)}
                className="mt-1 w-full rounded-xl border border-surface-200 px-3.5 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>

            <div className="sm:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="block text-xs font-semibold text-ink-700">
                  {videoType === 'meet' ? 'Google Meet 회의실 링크 *' : '영상 URL *'}
                </label>
                {videoType === 'meet' && (
                  <a
                    href="https://meet.google.com/new"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-safe-50 px-2.5 py-1 text-xs font-bold text-safe-700 hover:bg-safe-100"
                  >
                    <Video className="h-3.5 w-3.5" />
                    새 Google Meet 방 바로 만들기
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
              <input
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder={
                  videoType === 'meet'
                    ? 'https://meet.google.com/xxx-yyyy-zzz (위 버튼으로 생성 후 복사·붙여넣기)'
                    : videoType === 'youtube'
                      ? 'https://www.youtube.com/watch?v=...'
                      : 'https://.../safety-video.mp4'
                }
                className="mt-1 w-full rounded-xl border border-surface-200 px-3.5 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-ink-700">교육 설명</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="직원에게 안내할 교육 개요를 입력하세요."
                className="mt-1 w-full rounded-xl border border-surface-200 px-3.5 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700">
                최소 시청 비율 (%)
              </label>
              <input
                type="number"
                min={10}
                max={100}
                value={minWatchRatio}
                onChange={(e) => setMinWatchRatio(e.target.value)}
                className="mt-1 w-full rounded-xl border border-surface-200 px-3.5 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700">
                퀴즈 통과 기준 (%)
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={passScorePercent}
                onChange={(e) => setPassScorePercent(e.target.value)}
                className="mt-1 w-full rounded-xl border border-surface-200 px-3.5 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>
          </div>

          {/* 퀴즈 편집 영역 */}
          <div className="border-t border-surface-200 pt-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-ink-900">이수 확인 퀴즈 문항</h3>
                <p className="text-xs text-ink-500">권장 2~3문항 (질문이 비어 있으면 저장 제외)</p>
              </div>
              <button
                type="button"
                onClick={() => setQuizzes((prev) => [...prev, emptyQuiz()])}
                className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100"
              >
                <Plus className="h-3.5 w-3.5" />
                문항 추가
              </button>
            </div>

            <div className="mt-3 space-y-4">
              {quizzes.map((q, qIdx) => (
                <div
                  key={qIdx}
                  className="rounded-xl border border-surface-200 bg-surface-50 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-brand-700">문항 {qIdx + 1}</span>
                    {quizzes.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setQuizzes((prev) => prev.filter((_, idx) => idx !== qIdx))
                        }
                        className="inline-flex items-center gap-1 text-xs text-danger-600 hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        삭제
                      </button>
                    )}
                  </div>

                  <input
                    type="text"
                    value={q.question}
                    onChange={(e) =>
                      setQuizzes((prev) =>
                        prev.map((item, idx) =>
                          idx === qIdx ? { ...item, question: e.target.value } : item
                        )
                      )
                    }
                    placeholder="질문을 입력하세요"
                    className="w-full rounded-lg border border-surface-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
                  />

                  <div className="grid gap-2 sm:grid-cols-2">
                    {q.options.map((opt, oIdx) => (
                      <div key={oIdx} className="flex items-center gap-1.5">
                        <input
                          type="radio"
                          name={`ans-${qIdx}`}
                          checked={q.answerIndex === oIdx + 1}
                          onChange={() =>
                            setQuizzes((prev) =>
                              prev.map((item, idx) =>
                                idx === qIdx ? { ...item, answerIndex: oIdx + 1 } : item
                              )
                            )
                          }
                          title="정답 선택"
                          className="h-4 w-4 accent-safe-600"
                        />
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) =>
                            setQuizzes((prev) =>
                              prev.map((item, idx) => {
                                if (idx !== qIdx) return item;
                                const nextOpts = [...item.options] as [
                                  string,
                                  string,
                                  string,
                                  string,
                                ];
                                nextOpts[oIdx] = e.target.value;
                                return { ...item, options: nextOpts };
                              })
                            )
                          }
                          placeholder={`보기 ${oIdx + 1}`}
                          className="w-full rounded-lg border border-surface-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-brand-500"
                        />
                      </div>
                    ))}
                  </div>

                  <input
                    type="text"
                    value={q.explanation}
                    onChange={(e) =>
                      setQuizzes((prev) =>
                        prev.map((item, idx) =>
                          idx === qIdx ? { ...item, explanation: e.target.value } : item
                        )
                      )
                    }
                    placeholder="정답 해설 (선택 사항)"
                    className="w-full rounded-lg border border-surface-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-brand-500"
                  />
                </div>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-danger-600/20 bg-danger-50 px-3.5 py-2.5 text-xs font-semibold text-danger-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2 border-t border-surface-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-surface-200 px-4 py-2 text-sm font-semibold text-ink-600 hover:bg-surface-100"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-5 py-2 text-sm font-bold text-white hover:bg-brand-800 disabled:opacity-50"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              저장하기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
