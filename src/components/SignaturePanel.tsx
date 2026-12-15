import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Eraser,
  Loader2,
  Lock,
  Maximize2,
  PenTool,
  X,
} from 'lucide-react';
import type { Employee, TrainingRecord } from '../types';
import { UI_TEXT, type QuizLang } from '../utils/i18n';

interface SignaturePadSurfaceProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  hasStroke: boolean;
  onStrokeChange: (hasStroke: boolean) => void;
  placeholder: string;
  heightClass: string;
}

/**
 * iOS Safari / Android Chrome / 카카오톡 인앱 브라우저에서
 * 서명 중 화면 스크롤 및 당겨서 새로고침을 100% 차단하는 네이티브 터치+마우스 캔버스
 */
function SignaturePadSurface({
  canvasRef,
  hasStroke,
  onStrokeChange,
  placeholder,
  heightClass,
}: SignaturePadSurfaceProps) {
  const drawingRef = useRef(false);
  const onStrokeChangeRef = useRef(onStrokeChange);
  onStrokeChangeRef.current = onStrokeChange;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = '#0f172a';

    const getCoords = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top) * scaleY,
      };
    };

    const lockBodyScroll = () => {
      document.documentElement.style.overscrollBehavior = 'none';
      document.body.style.overscrollBehavior = 'none';
      document.body.style.touchAction = 'none';
    };

    const unlockBodyScroll = () => {
      document.documentElement.style.overscrollBehavior = '';
      document.body.style.overscrollBehavior = '';
      document.body.style.touchAction = '';
    };

    const startDraw = (clientX: number, clientY: number) => {
      const { x, y } = getCoords(clientX, clientY);
      ctx.beginPath();
      ctx.moveTo(x, y);
      // 점을 찍어도 선이 보이도록 미세 선분 추가
      ctx.lineTo(x + 0.1, y + 0.1);
      ctx.stroke();
      drawingRef.current = true;
      onStrokeChangeRef.current(true);
    };

    const moveDraw = (clientX: number, clientY: number) => {
      if (!drawingRef.current) return;
      const { x, y } = getCoords(clientX, clientY);
      ctx.lineTo(x, y);
      ctx.stroke();
    };

    const endDraw = () => {
      if (!drawingRef.current) return;
      drawingRef.current = false;
      ctx.closePath();
      unlockBodyScroll();
    };

    // 네이티브 터치 이벤트 ({ passive: false }로 모바일 스크롤 완벽 차단)
    const onTouchStart = (e: TouchEvent) => {
      if (e.cancelable) e.preventDefault();
      if (e.touches.length === 0) return;
      lockBodyScroll();
      const touch = e.touches[0];
      startDraw(touch.clientX, touch.clientY);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.cancelable) e.preventDefault();
      if (!drawingRef.current || e.touches.length === 0) return;
      const touch = e.touches[0];
      moveDraw(touch.clientX, touch.clientY);
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.cancelable) e.preventDefault();
      endDraw();
    };

    // PC 마우스 이벤트
    const onMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      startDraw(e.clientX, e.clientY);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!drawingRef.current) return;
      moveDraw(e.clientX, e.clientY);
    };

    const onMouseUp = () => {
      endDraw();
    };

    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd, { passive: false });
    canvas.addEventListener('touchcancel', onTouchEnd, { passive: false });
    canvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    return () => {
      unlockBodyScroll();
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
      canvas.removeEventListener('touchcancel', onTouchEnd);
      canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [canvasRef]);

  return (
    <div className="relative select-none overflow-hidden rounded-2xl border-2 border-dashed border-brand-200 bg-white overscroll-none">
      <canvas
        ref={canvasRef}
        width={640}
        height={240}
        style={{ touchAction: 'none', overscrollBehavior: 'none', WebkitUserSelect: 'none' }}
        className={`${heightClass} block w-full cursor-crosshair select-none touch-none`}
      />
      {!hasStroke && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center text-ink-400">
          <PenTool className="h-6 w-6 opacity-50" />
          <p className="mt-1.5 text-xs font-medium">{placeholder}</p>
        </div>
      )}
    </div>
  );
}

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
  const inlineCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const modalCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [hasStroke, setHasStroke] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalHasStroke, setModalHasStroke] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const t = UI_TEXT[lang];
  const videoCompleted = Boolean(record?.videoCompleted);
  const quizCompleted = !hasQuiz || Boolean(record?.quizPassed);
  const unlocked = videoCompleted && quizCompleted;
  const alreadySigned = Boolean(record?.signatureCompleted);

  // 전체화면 서명 모달 열릴 때 배경 페이지 스크롤 완전 잠금
  useEffect(() => {
    if (!modalOpen) return;
    const prevOverflow = document.body.style.overflow;
    const prevOverscroll = document.documentElement.style.overscrollBehavior;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';
    return () => {
      document.body.style.overflow = prevOverflow;
      document.documentElement.style.overscrollBehavior = prevOverscroll;
    };
  }, [modalOpen]);

  const clearCanvas = (ref: React.RefObject<HTMLCanvasElement | null>) => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleClearInline = useCallback(() => {
    clearCanvas(inlineCanvasRef);
    setHasStroke(false);
    setError('');
  }, []);

  const handleClearModal = useCallback(() => {
    clearCanvas(modalCanvasRef);
    setModalHasStroke(false);
  }, []);

  const handleApplyModalSignature = () => {
    const src = modalCanvasRef.current;
    const dst = inlineCanvasRef.current;
    if (src && dst && modalHasStroke) {
      const dstCtx = dst.getContext('2d');
      if (dstCtx) {
        dstCtx.clearRect(0, 0, dst.width, dst.height);
        dstCtx.drawImage(src, 0, 0, dst.width, dst.height);
        setHasStroke(true);
        setError('');
      }
    }
    setModalOpen(false);
  };

  const exportCompactSignature = (): string => {
    const source = inlineCanvasRef.current;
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
          {/* 상단 도구 버튼 (화면 고정 크게 서명 / 지우기) */}
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setModalHasStroke(false);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-100"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              {t.signExpandBtn}
            </button>
            <button
              type="button"
              onClick={handleClearInline}
              className="inline-flex items-center gap-1 rounded-xl border border-surface-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-600 transition hover:bg-surface-100"
            >
              <Eraser className="h-3.5 w-3.5" />
              {t.signClearBtn}
            </button>
          </div>

          <SignaturePadSurface
            canvasRef={inlineCanvasRef}
            hasStroke={hasStroke}
            onStrokeChange={(v) => {
              setHasStroke(v);
              if (v) setError('');
            }}
            placeholder={t.signPlaceholder}
            heightClass="h-44 sm:h-48"
          />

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

      {/* 모바일 전용 전체화면 고정 서명 모달 (스크롤 완전 잠금) */}
      {modalOpen && (
        <div
          style={{ touchAction: 'none', overscrollBehavior: 'none' }}
          className="fixed inset-0 z-50 flex flex-col justify-center bg-brand-900/75 p-4 backdrop-blur-xs overscroll-none"
        >
          <div className="mx-auto w-full max-w-lg rounded-3xl bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-base font-bold text-ink-900">
                <PenTool className="h-4 w-4 text-brand-600" />
                {t.signModalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-ink-400 hover:bg-surface-100 hover:text-ink-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4">
              <SignaturePadSurface
                canvasRef={modalCanvasRef}
                hasStroke={modalHasStroke}
                onStrokeChange={setModalHasStroke}
                placeholder={t.signPlaceholder}
                heightClass="h-64 sm:h-72"
              />
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleClearModal}
                className="inline-flex items-center gap-1.5 rounded-xl border border-surface-200 px-3.5 py-2.5 text-xs font-semibold text-ink-600 hover:bg-surface-100"
              >
                <Eraser className="h-4 w-4" />
                {t.signClearBtn}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-surface-200 px-4 py-2.5 text-xs font-semibold text-ink-600 hover:bg-surface-100"
                >
                  {t.signModalCancelBtn}
                </button>
                <button
                  type="button"
                  onClick={handleApplyModalSignature}
                  disabled={!modalHasStroke}
                  className="rounded-xl bg-brand-700 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-brand-800 disabled:opacity-50"
                >
                  {t.signModalApplyBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
