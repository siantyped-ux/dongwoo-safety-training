import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  PlaySquare,
  X,
  ZoomIn,
} from 'lucide-react';
import { UI_TEXT, type QuizLang } from '../utils/i18n';

interface UserGuideViewProps {
  lang: QuizLang;
  onBack: () => void;
}

export function UserGuideView({ lang, onBack }: UserGuideViewProps) {
  const t = UI_TEXT[lang];
  const [zoomImage, setZoomImage] = useState<{ src: string; title: string } | null>(null);
  const baseUrl = import.meta.env.BASE_URL || '/';

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      {/* 상단 돌아가기 & 타이틀 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl border border-surface-200 bg-white px-3.5 py-2 text-xs font-semibold text-ink-700 transition hover:bg-surface-100"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.guideBackBtn}
        </button>
      </div>

      {/* 헤더 배너 */}
      <section className="mt-4 rounded-3xl bg-brand-700 p-6 text-white shadow-sm sm:p-7">
        <div className="flex items-start gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
            <BookOpen className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold sm:text-2xl">{t.guidePageTitle}</h1>
            <p className="mt-1 text-xs leading-relaxed text-brand-100 sm:text-sm">
              {t.guidePageSub}
            </p>
          </div>
        </div>
      </section>

      {/* 2가지 교육 파트 요약 */}
      <section className="mt-5">
        <h2 className="text-base font-bold text-ink-900">{t.guideSummaryTitle}</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-brand-200 bg-brand-50/70 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-brand-900">
              <CalendarClock className="h-4 w-4 text-brand-700" />
              <span>{t.guideRegularCardTitle}</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-700">
              {t.guideRegularCardDesc}
            </p>
          </div>
          <div className="rounded-2xl border border-safe-100 bg-safe-50/70 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-safe-700">
              <PlaySquare className="h-4 w-4 text-safe-600" />
              <span>{t.guideAlwaysCardTitle}</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-700">
              {t.guideAlwaysCardDesc}
            </p>
          </div>
        </div>
      </section>

      {/* 5단계 실제 캡처 사진 가이드 */}
      <section className="mt-6 space-y-5">
        {t.guideSteps.map((item) => {
          const imgSrc = `${baseUrl}${item.imageFile}`;
          return (
            <article
              key={item.step}
              className="overflow-hidden rounded-3xl border border-surface-200 bg-white shadow-xs"
            >
              <div className="grid items-center gap-5 p-5 sm:p-6 lg:grid-cols-12">
                {/* 왼쪽 설명 */}
                <div className="lg:col-span-5">
                  <div className="inline-flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-700 text-xs font-extrabold text-white">
                      {item.step}
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-base font-bold text-ink-900 sm:text-lg">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-ink-600 sm:text-sm">
                    {item.desc}
                  </p>

                  <ul className="mt-3.5 space-y-2">
                    {item.tips.map((tip, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 rounded-xl bg-surface-50 px-3 py-2 text-xs leading-relaxed text-ink-700"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-safe-600" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 오른쪽 실제 화면 캡처 */}
                <div className="lg:col-span-7">
                  <button
                    type="button"
                    onClick={() => setZoomImage({ src: imgSrc, title: `STEP ${item.step}. ${item.title}` })}
                    className="group relative block w-full overflow-hidden rounded-2xl border border-surface-200 bg-surface-100 text-left shadow-xs transition hover:border-brand-300"
                  >
                    <img
                      src={imgSrc}
                      alt={item.title}
                      loading="lazy"
                      className="w-full object-cover object-top transition duration-300 group-hover:scale-[1.01]"
                    />
                    <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-brand-900/80 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                      <ZoomIn className="h-3.5 w-3.5" />
                      {t.guideClickZoomHint}
                    </span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <div className="mt-8 flex justify-center">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-2xl bg-brand-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-800"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.guideBackBtn}
        </button>
      </div>

      {/* 이미지 확대 모달 */}
      {zoomImage && (
        <div
          onClick={() => setZoomImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-900/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-surface-200 px-4 py-3">
              <p className="text-sm font-bold text-ink-900">{zoomImage.title}</p>
              <button
                type="button"
                onClick={() => setZoomImage(null)}
                className="rounded-lg p-1 text-ink-500 hover:bg-surface-100 hover:text-ink-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[80vh] overflow-auto bg-surface-100 p-3">
              <img src={zoomImage.src} alt={zoomImage.title} className="mx-auto w-full rounded-xl" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
