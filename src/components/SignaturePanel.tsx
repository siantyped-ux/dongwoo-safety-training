import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Award, CheckCircle2, Eraser, Loader2, Lock, PenTool } from 'lucide-react';
import type { Employee, TrainingRecord } from '../types';

interface SignaturePanelProps {
  employee: Employee;
  hasQuiz: boolean;
  record: TrainingRecord | null;
  onSubmitSignature: (signatureDataUrl: string) => Promise<void>;
  onBackToList: () => void;
}

export function SignaturePanel({
  employee,
  hasQuiz,
  record,
  onSubmitSignature,
  onBackToList,
}: SignaturePanelProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [hasStroke, setHasStroke] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const videoCompleted = Boolean(record?.videoCompleted);
  const quizCompleted = !hasQuiz || Boolean(record?.quizPassed);
  const unlocked = videoCompleted && quizCompleted;
  const alreadySigned = Boolean(record?.signatureCompleted);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#0f172a';
  }, [unlocked, alreadySigned]);

  const getPoint = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    drawingRef.current = true;
    setHasStroke(true);
    setError('');
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
    setError('');
  };

  const exportCompactSignature = (): string => {
    const source = canvasRef.current;
    if (!source) return '';
    const out = document.createElement('canvas');
    out.width = 320;
    out.height = 110;
    const ctx = out.getContext('2d');
    if (!ctx) return source.toDataURL('image/png');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(source, 0, 0, out.width, out.height);
    return out.toDataURL('image/png');
  };

  const handleSubmit = async () => {
    if (!hasStroke) {
      setError('서명란에 본인 서명을 입력해 주세요. (Please sign above.)');
      return;
    }
    if (!agreed) {
      setError('교육 이수 확인 동의에 체크해 주세요. (Please check the confirmation box.)');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const dataUrl = exportCompactSignature();
      await onSubmitSignature(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : '서명 저장에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-2xl border border-surface-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-ink-900 sm:text-lg">
            <PenTool className="h-5 w-5 text-brand-600" />
            참석 확인 전자서명 / Attendance Signature
          </h2>
          <p className="mt-0.5 text-xs text-ink-500">
            법정 안전보건교육 이수 증빙을 위해 본인 자필 서명을 입력해 주세요.
          </p>
        </div>

        {alreadySigned && (
          <span className="inline-flex items-center gap-1 rounded-full bg-safe-50 px-3 py-1 text-xs font-bold text-safe-700">
            <Award className="h-4 w-4" />
            최종 이수 완료
          </span>
        )}
      </div>

      {!unlocked ? (
        <div className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-surface-200 bg-surface-50 px-5 py-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-200 text-ink-500">
            <Lock className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-bold text-ink-800">
            {hasQuiz
              ? '영상 시청과 확인 퀴즈를 모두 통과하면 서명란이 열립니다'
              : '영상 시청을 완료하면 서명란이 열립니다'}
          </p>
          <p className="mt-1 text-xs text-ink-500">
            Complete the video and quiz first to unlock the attendance signature.
          </p>
        </div>
      ) : alreadySigned ? (
        <div className="mt-5 space-y-4">
          <div className="rounded-2xl border border-safe-100 bg-safe-50 p-5 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-safe-600" />
            <h3 className="mt-2 text-lg font-bold text-safe-700">
              안전교육 이수 및 본인 서명이 완료되었습니다!
            </h3>
            <p className="mt-1 text-xs text-safe-700/85">
              Training completed and signed. Thank you, {employee.name}.
            </p>
            {record?.completedAt && (
              <p className="mt-1.5 text-xs font-semibold text-safe-700">
                최종 이수 일시: {record.completedAt}
              </p>
            )}

            {record?.signatureDataUrl && (
              <div className="mx-auto mt-4 inline-block rounded-xl border border-safe-100 bg-white p-3 shadow-xs">
                <img
                  src={record.signatureDataUrl}
                  alt="제출된 전자서명"
                  className="h-20 w-auto object-contain"
                />
                <p className="mt-1 text-xs text-ink-500">
                  서명자: {employee.name} ({employee.empId})
                </p>
              </div>
            )}
          </div>

          <div className="flex justify-end">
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
        <div className="mt-5 space-y-4">
          <div className="relative overflow-hidden rounded-2xl border-2 border-dashed border-brand-200 bg-white">
            <canvas
              ref={canvasRef}
              width={640}
              height={220}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="h-44 w-full cursor-crosshair touch-none sm:h-48"
            />
            {!hasStroke && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-ink-400">
                <PenTool className="h-6 w-6 opacity-50" />
                <p className="mt-1.5 text-xs font-medium">
                  여기에 손가락 또는 마우스로 서명해 주세요 (Sign here)
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg border border-surface-200 bg-white/95 px-2.5 py-1 text-xs font-semibold text-ink-600 shadow-xs hover:bg-surface-100"
            >
              <Eraser className="h-3.5 w-3.5" />
              지우기
            </button>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-surface-200 bg-surface-50 p-3.5 text-xs text-ink-700">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => {
                setAgreed(e.target.checked);
                setError('');
              }}
              className="mt-0.5 h-4 w-4 accent-brand-700"
            />
            <span className="leading-relaxed">
              본인(<strong>{employee.name}</strong>)은 본 안전보건교육 영상을 직접 시청하고
              확인 평가를 완료하였으며, 교육 내용을 현장에서 준수할 것을 확인합니다.
              <br />
              <span className="text-ink-500">
                I confirm that I personally completed this safety training and understand the
                safety rules.
              </span>
            </span>
          </label>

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
                <span>전자서명 및 최종 이수 기록 저장 중...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>서명 제출하고 최종 이수 완료 / Submit Signature</span>
              </>
            )}
          </button>
        </div>
      )}
    </section>
  );
}
