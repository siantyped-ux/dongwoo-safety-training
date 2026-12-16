import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Download,
  ExternalLink,
  PlaySquare,
  Smartphone,
  Video,
  X,
  ZoomIn,
} from 'lucide-react';
import { UI_TEXT, type QuizLang } from '../utils/i18n';

interface UserGuideViewProps {
  lang: QuizLang;
  onBack: () => void;
}

const GOOGLE_MEET_ANDROID_URL =
  'https://play.google.com/store/apps/details?id=com.google.android.apps.tachyon';
const GOOGLE_MEET_IOS_URL = 'https://apps.apple.com/kr/app/google-meet/id1096918571';

export function UserGuideView({ lang, onBack }: UserGuideViewProps) {
  const t = UI_TEXT[lang];
  const [activeTab, setActiveTab] = useState<'regular' | 'always'>('regular');
  const [zoomImage, setZoomImage] = useState<{ src: string; title: string } | null>(null);
  const baseUrl = import.meta.env.BASE_URL || '/';

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      {/* 상단 돌아가기 */}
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

      {/* 2가지 교육 파트 선택 탭 카드 */}
      <section className="mt-5">
        <h2 className="text-base font-bold text-ink-900">{t.guideSummaryTitle}</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setActiveTab('regular')}
            className={`rounded-2xl border p-4 text-left transition ${
              activeTab === 'regular'
                ? 'border-brand-700 bg-brand-50 ring-2 ring-brand-200'
                : 'border-surface-200 bg-white hover:border-brand-200 hover:bg-brand-50/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-brand-900">
                <Smartphone className="h-4 w-4 text-brand-700" />
                <span>{t.guideRegularCardTitle}</span>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  activeTab === 'regular'
                    ? 'bg-brand-700 text-white'
                    : 'bg-surface-100 text-ink-600'
                }`}
              >
                {t.guideTabRegular}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-700">
              {t.guideRegularCardDesc}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('always')}
            className={`rounded-2xl border p-4 text-left transition ${
              activeTab === 'always'
                ? 'border-safe-600 bg-safe-50 ring-2 ring-safe-100'
                : 'border-surface-200 bg-white hover:border-safe-100 hover:bg-safe-50/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-safe-700">
                <PlaySquare className="h-4 w-4 text-safe-600" />
                <span>{t.guideAlwaysCardTitle}</span>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  activeTab === 'always'
                    ? 'bg-safe-600 text-white'
                    : 'bg-surface-100 text-ink-600'
                }`}
              >
                {t.guideTabAlways}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-700">
              {t.guideAlwaysCardDesc}
            </p>
          </button>
        </div>
      </section>

      {/* 탭 1: 정기 안전보건교육 (모바일 Google Meet 앱 설치 ~ 서명 6단계) */}
      {activeTab === 'regular' && (
        <section className="mt-6 space-y-5">
          {/* 모바일 Meet 안내 + 5분 전 체크리스트 */}
          <div className="rounded-3xl border border-brand-200 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-white">
                  <CalendarClock className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-brand-900 sm:text-lg">
                    {t.guideMeetBannerTitle}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-600 sm:text-sm">
                    {t.guideMeetBannerSub}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-warn-100 bg-warn-50/80 p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold text-warn-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {t.guideMeetChecklistTitle}
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-ink-700">
                {t.guideMeetChecklist.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-safe-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 모바일 6단계 카드 */}
          {t.guideMobileMeetSteps.map((item) => (
            <article
              key={item.step}
              className="overflow-hidden rounded-3xl border border-surface-200 bg-white shadow-xs"
            >
              <div className="grid items-center gap-5 p-5 sm:p-6 lg:grid-cols-12">
                {/* 왼쪽 설명 */}
                <div className="lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-700 text-xs font-extrabold text-white">
                      {item.step}
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                      STEP {item.step}
                    </span>
                    <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-base font-bold text-ink-900 sm:text-lg">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-ink-600 sm:text-sm">
                    {item.desc}
                  </p>

                  {item.hasStoreLinks && (
                    <div className="mt-3.5 flex flex-wrap gap-2">
                      <a
                        href={GOOGLE_MEET_ANDROID_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-safe-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-safe-700"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>{t.guideAndroidBtn}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <a
                        href={GOOGLE_MEET_IOS_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-brand-800"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>{t.guideIosBtn}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}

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

                {/* 오른쪽 스마트폰 화면 흐름 요약 목업 */}
                <div className="lg:col-span-5">
                  <div className="mx-auto max-w-xs rounded-3xl border-4 border-brand-900 bg-brand-900 p-2 shadow-md">
                    <div className="mx-auto mb-2 h-1.5 w-14 rounded-full bg-white/25" />
                    <div className="rounded-2xl bg-surface-50 p-4">
                      <div className="flex items-center justify-between text-[11px] font-bold text-brand-700">
                        <span className="inline-flex items-center gap-1">
                          <Video className="h-3.5 w-3.5" />
                          STEP {item.step}
                        </span>
                        <span className="text-ink-400">Mobile</span>
                      </div>
                      <div className="mt-3 space-y-2">
                        {item.mockupLines.map((line, idx) => (
                          <div
                            key={idx}
                            className={`rounded-xl px-3 py-2.5 text-center text-xs font-bold ${
                              idx === item.mockupLines.length - 1
                                ? 'bg-brand-700 text-white shadow-xs'
                                : 'border border-surface-200 bg-white text-ink-800'
                            }`}
                          >
                            {line}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* 탭 2: 상시 법정의무교육 (실제 화면 캡처 5단계 사진 가이드) */}
      {activeTab === 'always' && (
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
                      onClick={() =>
                        setZoomImage({ src: imgSrc, title: `STEP ${item.step}. ${item.title}` })
                      }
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
      )}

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
              <img
                src={zoomImage.src}
                alt={zoomImage.title}
                className="mx-auto w-full rounded-xl"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
