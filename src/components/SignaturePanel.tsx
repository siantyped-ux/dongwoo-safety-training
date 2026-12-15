import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Award, CheckCircle2, Eraser, Loader2, Lock, PenTool } from 'lucide-react';
import type { Employee, TrainingRecord } from '../types';
import { UI_TEXT, type QuizLang } from '../utils/i18n';

interface SignaturePanelProps {
  employee: Employee;
  hasQuiz: boolean;
  record: TrainingRecord | null;
  lang: QuizLang;
  onSubmitSignature: (signatureDataUrl: string) => Promise<void>;
  onBackToList: () => void;
}

export function SignaturePanel({
  employee,
  hasQuiz,
  record,
  lang,
  onSubmitSignature,
  onBackToList,
}: SignaturePanelProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [hasStroke, setHasStroke] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const t = UI_TEXT[lang];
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
      setError(t.signNeedStroke);
      return;
    }
    if (!agreed) {
      setError(t.signNeedAgree);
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
            {t.signTitle}
          </h2>
          <p className="mt-0.5 text-xs text-ink-500">{t.signSub}</p>
        </div>

        {alreadySigned && (
          <span className="inline-flex items-center gap-1 rounded-full bg-safe-50 px-3 py-1 text-xs font-bold text-safe-700">
            <Award className="h-4 w-4" />
            {t.signDoneBadge}
          </span>
        )}
      </div>

      {!unlocked ? (
        <div className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-surface-200 bg-surface-50 px-5 py-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-200 text-ink-500">
            <Lock className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-bold text-ink-800">
            {hasQuiz ? t.signLockedWithQuiz : t.signLockedVideoOnly}
          </p>
        </div>
      ) : alreadySigned ? (
        <div className="mt-5 space-y-4">
          <div className="rounded-2xl border border-safe-100 bg-safe-50 p-5 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-safe-600" />
            <h3 className="mt-2 text-lg font-bold text-safe-700">{t.signDoneHeading}</h3>
            {record?.completedAt && (
              <p className="mt-1.5 text-xs font-semibold text-safe-700">
                {t.signCompletedAt}: {record.completedAt}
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
                  {employee.name} ({employee.empId})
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
              {t.backToListBtn}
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
                <p className="mt-1.5 text-xs font-medium">{t.signPlaceholder}</p>
              </div>
            )}
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg border border-surface-200 bg-white/95 px-2.5 py-1 text-xs font-semibold text-ink-600 shadow-xs hover:bg-surface-100"
            >
              <Eraser className="h-3.5 w-3.5" />
              {t.signClearBtn}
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
            <span className="leading-relaxed">{t.signAgreeText(employee.name)}</span>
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
                <span>{t.signSubmittingBtn}</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>{t.signSubmitBtn}</span>
              </>
            )}
          </button>
        </div>
      )}
    </section>
  );
}
