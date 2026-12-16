import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  EyeOff,
  FastForward,
  Play,
  RotateCcw,
  Save,
  ShieldAlert,
} from 'lucide-react';
import type { Course, TrainingRecord } from '../types';
import { extractYouTubeId, formatSeconds } from '../utils/format';
import { UI_TEXT, type QuizLang } from '../utils/i18n';

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlaybackRate: () => number;
  setPlaybackRate: (rate: number) => void;
  getPlayerState: () => number;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        options: {
          videoId: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: (event: { target: YTPlayer }) => void;
            onStateChange?: (event: { data: number; target: YTPlayer }) => void;
            onPlaybackRateChange?: (event: { data: number; target: YTPlayer }) => void;
          };
        }
      ) => YTPlayer;
      PlayerState: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<void> | null = null;

function loadYouTubeIframeApi(): Promise<void> {
  if (window.YT?.Player) {
    return Promise.resolve();
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<void>((resolve) => {
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevCallback) prevCallback();
      resolve();
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  });

  return ytApiPromise;
}

export interface ProgressSnapshot {
  watchedSeconds: number;
  maxReachedSeconds: number;
  durationSeconds: number;
}

interface VideoPlayerProps {
  course: Course;
  record: TrainingRecord | null;
  lang: QuizLang;
  saving: boolean;
  lastSavedAt: string;
  onSaveProgress: (snapshot: ProgressSnapshot) => Promise<void>;
}

export function VideoPlayer({
  course,
  record,
  lang,
  saving,
  lastSavedAt,
  onSaveProgress,
}: VideoPlayerProps) {
  const initialWatched = record?.watchedSeconds ?? 0;
  const initialMaxReached = record?.maxReachedSeconds ?? 0;
  const initialDuration = Math.max(course.durationSeconds || 0, record?.durationSeconds || 0);
  const t = UI_TEXT[lang];

  const [safetyConfirmed, setSafetyConfirmed] = useState(Boolean(record?.videoCompleted));

  const [duration, setDuration] = useState(initialDuration);
  const [currentTime, setCurrentTime] = useState(initialMaxReached);
  const [watchedSeconds, setWatchedSeconds] = useState(initialWatched);
  const [maxReached, setMaxReached] = useState(initialMaxReached);
  const [isPlaying, setIsPlaying] = useState(false);
  const [warningMsg, setWarningMsg] = useState('');
  const [tabPausedNotice, setTabPausedNotice] = useState(false);
  const [ytError, setYtError] = useState('');
  const [mp4Error, setMp4Error] = useState('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayer | null>(null);

  const watchedRef = useRef(initialWatched);
  const maxReachedRef = useRef(initialMaxReached);
  const durationRef = useRef(initialDuration);
  const isPlayingRef = useRef(false);
  const lastSavedWatchedRef = useRef(initialWatched);
  const unlockedNotifiedRef = useRef(Boolean(record?.videoCompleted));
  const warningTimerRef = useRef<number | null>(null);

  const isReviewMode = Boolean(record?.videoCompleted);
  const onSaveRef = useRef(onSaveProgress);
  onSaveRef.current = onSaveProgress;

  const showWarning = (msg: string) => {
    setWarningMsg(msg);
    if (warningTimerRef.current) window.clearTimeout(warningTimerRef.current);
    warningTimerRef.current = window.setTimeout(() => {
      setWarningMsg('');
    }, 3500);
  };

  const flushProgress = (force = false) => {
    const currentWatched = Math.round(watchedRef.current);
    if (!force && currentWatched <= lastSavedWatchedRef.current) return;
    lastSavedWatchedRef.current = currentWatched;
    void onSaveRef.current({
      watchedSeconds: currentWatched,
      maxReachedSeconds: Math.round(maxReachedRef.current),
      durationSeconds: Math.round(durationRef.current),
    });
  };

  // 다른 브라우저 탭/앱으로 이동 시 자동 일시정지
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && isPlayingRef.current) {
        if (course.videoType === 'mp4' && videoRef.current) {
          videoRef.current.pause();
        } else if (course.videoType === 'youtube' && ytPlayerRef.current) {
          ytPlayerRef.current.pauseVideo();
        }
        setTabPausedNotice(true);
        flushProgress(true);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [course.videoType]);

  // 1초 간격 정밀 시청시간 누적 + 빨리감기/배속 검증 + 10초 주기 자동 저장
  useEffect(() => {
    let tickCounter = 0;

    const timer = window.setInterval(() => {
      if (!isPlayingRef.current || document.hidden) return;

      let pos = 0;
      let dur = durationRef.current;

      if (course.videoType === 'mp4' && videoRef.current) {
        const vid = videoRef.current;
        pos = vid.currentTime || 0;
        if (vid.duration && !Number.isNaN(vid.duration) && Number.isFinite(vid.duration)) {
          dur = Math.max(dur, Math.round(vid.duration));
        }
        if (!isReviewMode && vid.playbackRate !== 1) {
          vid.playbackRate = 1;
          showWarning('교육 영상은 1배속(정상 속도)으로만 시청할 수 있습니다.');
        }
      } else if (course.videoType === 'youtube' && ytPlayerRef.current) {
        pos = ytPlayerRef.current.getCurrentTime?.() || 0;
        const ytDur = ytPlayerRef.current.getDuration?.() || 0;
        if (ytDur > 0) {
          dur = Math.max(dur, Math.round(ytDur));
        }
        if (!isReviewMode && ytPlayerRef.current.getPlaybackRate?.() !== 1) {
          ytPlayerRef.current.setPlaybackRate(1);
          showWarning('교육 영상은 1배속(정상 속도)으로만 시청할 수 있습니다.');
        }
      }

      if (dur > durationRef.current) {
        durationRef.current = dur;
        setDuration(dur);
      }

      // 미시청 구간으로 빨리감기 차단
      if (!isReviewMode && pos > maxReachedRef.current + 2.5) {
        const revertTo = maxReachedRef.current;
        if (course.videoType === 'mp4' && videoRef.current) {
          videoRef.current.currentTime = revertTo;
        } else if (course.videoType === 'youtube' && ytPlayerRef.current) {
          ytPlayerRef.current.seekTo(revertTo, true);
        }
        setCurrentTime(revertTo);
        showWarning('아직 시청하지 않은 구간으로 건너뛸 수 없습니다.');
        return;
      }

      setCurrentTime(pos);

      if (pos > maxReachedRef.current) {
        maxReachedRef.current = pos;
        setMaxReached(pos);
      }

      const nextWatched = dur > 0 ? Math.min(dur, watchedRef.current + 1) : watchedRef.current + 1;
      watchedRef.current = nextWatched;
      setWatchedSeconds(nextWatched);

      const pct = dur > 0 ? Math.round((nextWatched / dur) * 100) : 0;
      if (!unlockedNotifiedRef.current && dur > 0 && pct >= course.minWatchRatio) {
        unlockedNotifiedRef.current = true;
        flushProgress(true);
      }

      tickCounter += 1;
      if (tickCounter % 10 === 0) {
        flushProgress(false);
      }
    }, 1000);

    return () => {
      window.clearInterval(timer);
      flushProgress(false);
    };
  }, [course.videoType, course.minWatchRatio, isReviewMode]);

  // YouTube IFrame 플레이어 초기화
  useEffect(() => {
    if (course.videoType !== 'youtube') return;

    const videoId = extractYouTubeId(course.videoUrl);
    if (!videoId) {
      setYtError('유효한 YouTube 영상 URL이 아닙니다. 관리자에게 문의해 주세요.');
      return;
    }

    let cancelled = false;
    setYtError('');

    void loadYouTubeIframeApi().then(() => {
      if (cancelled || !ytContainerRef.current || !window.YT?.Player) return;

      const hostEl = document.createElement('div');
      ytContainerRef.current.innerHTML = '';
      ytContainerRef.current.appendChild(hostEl);

      ytPlayerRef.current = new window.YT.Player(hostEl, {
        videoId,
        playerVars: {
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          disablekb: 1,
          start: initialMaxReached > 3 && !isReviewMode ? Math.floor(initialMaxReached) : 0,
        },
        events: {
          onReady: (e) => {
            const ytDur = Math.round(e.target.getDuration() || 0);
            if (ytDur > 0) {
              durationRef.current = Math.max(durationRef.current, ytDur);
              setDuration(durationRef.current);
            }
          },
          onStateChange: (e) => {
            const state = e.data;
            if (state === window.YT?.PlayerState.PLAYING) {
              isPlayingRef.current = true;
              setIsPlaying(true);
              setTabPausedNotice(false);
            } else if (state === window.YT?.PlayerState.PAUSED) {
              isPlayingRef.current = false;
              setIsPlaying(false);
              flushProgress(false);
            } else if (state === window.YT?.PlayerState.ENDED) {
              isPlayingRef.current = false;
              setIsPlaying(false);
              if (durationRef.current > 0) {
                watchedRef.current = Math.max(watchedRef.current, durationRef.current);
                maxReachedRef.current = Math.max(maxReachedRef.current, durationRef.current);
                setWatchedSeconds(watchedRef.current);
                setMaxReached(maxReachedRef.current);
              }
              flushProgress(true);
            }
          },
          onPlaybackRateChange: (e) => {
            if (!isReviewMode && e.data !== 1) {
              e.target.setPlaybackRate(1);
              showWarning('교육 영상은 1배속(정상 속도)으로만 시청할 수 있습니다.');
            }
          },
        },
      });
    });

    return () => {
      cancelled = true;
      if (ytPlayerRef.current) {
        ytPlayerRef.current.destroy();
        ytPlayerRef.current = null;
      }
    };
  }, [course.videoType, course.videoUrl]);

  const progressPercent =
    duration > 0 ? Math.min(100, Math.round((Math.min(watchedSeconds, duration) / duration) * 100)) : 0;
  const videoDone = Boolean(record?.videoCompleted) || progressPercent >= course.minWatchRatio;

  const handleResumeFromLast = () => {
    const target = Math.max(0, maxReachedRef.current - 1);
    if (course.videoType === 'mp4' && videoRef.current) {
      videoRef.current.currentTime = target;
      void videoRef.current.play();
    } else if (course.videoType === 'youtube' && ytPlayerRef.current) {
      ytPlayerRef.current.seekTo(target, true);
      ytPlayerRef.current.playVideo();
    }
    setTabPausedNotice(false);
  };

  return (
    <div className="space-y-4">
      {/* 영상 프레임 */}
      <div className="relative overflow-hidden rounded-2xl border border-surface-200 bg-brand-900 shadow-sm">
        <div className="aspect-video w-full">
          {course.videoType === 'youtube' ? (
            ytError ? (
              <div className="flex h-full items-center justify-center p-6 text-center text-sm text-white">
                {ytError}
              </div>
            ) : (
              <div ref={ytContainerRef} className="h-full w-full [&>iframe]:h-full [&>iframe]:w-full" />
            )
          ) : mp4Error ? (
            <div className="flex h-full flex-col items-center justify-center p-6 text-center text-sm text-white">
              <AlertTriangle className="h-8 w-8 text-warn-100" />
              <p className="mt-2 font-semibold">{mp4Error}</p>
              <p className="mt-1 text-xs text-brand-200">{course.videoUrl}</p>
            </div>
          ) : (
            <video
              ref={videoRef}
              src={course.videoUrl}
              controls
              playsInline
              preload="metadata"
              controlsList="nodownload noplaybackrate"
              className="h-full w-full bg-black object-contain"
              onError={() => {
                setMp4Error(
                  '영상을 불러올 수 없습니다. 영상 URL 또는 네트워크 상태를 확인해 주세요.'
                );
              }}
              onLoadedMetadata={(e) => {
                setMp4Error('');
                const vid = e.currentTarget;
                const vidDur = Math.round(vid.duration || 0);
                if (vidDur > 0) {
                  durationRef.current = Math.max(durationRef.current, vidDur);
                  setDuration(durationRef.current);
                }
                if (initialMaxReached > 2 && initialMaxReached < vidDur - 1 && !isReviewMode) {
                  vid.currentTime = initialMaxReached;
                }
              }}
              onPlay={() => {
                isPlayingRef.current = true;
                setIsPlaying(true);
                setTabPausedNotice(false);
              }}
              onPause={() => {
                isPlayingRef.current = false;
                setIsPlaying(false);
                flushProgress(false);
              }}
              onSeeking={(e) => {
                const vid = e.currentTarget;
                if (!isReviewMode && vid.currentTime > maxReachedRef.current + 2.5) {
                  vid.currentTime = maxReachedRef.current;
                  showWarning('아직 시청하지 않은 구간으로 건너뛸 수 없습니다.');
                }
              }}
              onRateChange={(e) => {
                if (!isReviewMode && e.currentTarget.playbackRate !== 1) {
                  e.currentTarget.playbackRate = 1;
                  showWarning('교육 영상은 1배속(정상 속도)으로만 시청할 수 있습니다.');
                }
              }}
              onEnded={() => {
                isPlayingRef.current = false;
                setIsPlaying(false);
                if (durationRef.current > 0) {
                  watchedRef.current = Math.max(watchedRef.current, durationRef.current);
                  maxReachedRef.current = Math.max(maxReachedRef.current, durationRef.current);
                  setWatchedSeconds(watchedRef.current);
                  setMaxReached(maxReachedRef.current);
                }
                flushProgress(true);
              }}
            />
          )}
        </div>

        {/* 빨리감기/배속 차단 토스트 */}
        {warningMsg && (
          <div className="absolute left-4 right-4 top-4 z-20 flex items-center gap-2 rounded-xl bg-danger-600/95 px-4 py-2.5 text-xs font-semibold text-white shadow-lg">
            <FastForward className="h-4 w-4 shrink-0" />
            <span>{warningMsg}</span>
          </div>
        )}

        {/* 작업 중 · 운전 중 수강 금지 확인 게이트 (안전보건교육규정 별표 2 모바일/원격 요건) */}
        {!safetyConfirmed && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-brand-900/92 p-5 text-center text-white backdrop-blur-xs sm:p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-warn-600/20 text-warn-100 ring-1 ring-warn-100/30">
              <ShieldAlert className="h-7 w-7" />
            </div>
            <h3 className="mt-3 text-base font-bold sm:text-lg">{t.safetyNoticeTitle}</h3>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-brand-100 sm:text-sm">
              {t.safetyNoticeBody}
            </p>
            <button
              type="button"
              onClick={() => setSafetyConfirmed(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-safe-600 px-5 py-3 text-xs font-bold text-white shadow-md transition hover:bg-safe-700 sm:text-sm"
            >
              <CheckCircle2 className="h-4 w-4" />
              {t.safetyNoticeAgreeBtn}
            </button>
          </div>
        )}

        {/* 다른 탭 이동 자동 일시정지 안내 */}
        {tabPausedNotice && !isPlaying && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-brand-900/80 p-6 text-center text-white backdrop-blur-xs">
            <EyeOff className="h-10 w-10 text-warn-100" />
            <p className="mt-3 text-base font-bold">
              다른 화면으로 이동하여 재생이 일시정지되었습니다
            </p>
            <p className="mt-1 text-xs text-brand-100">
              Video paused because you switched tabs. Click below to continue.
            </p>
            <button
              type="button"
              onClick={handleResumeFromLast}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-600"
            >
              <Play className="h-4 w-4" />
              계속 시청하기 / Resume
            </button>
          </div>
        )}
      </div>

      {/* 실시간 시청시간 · 진도율 상태 카드 */}
      <div className="rounded-2xl border border-surface-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {videoDone ? (
              <CheckCircle2 className="h-5 w-5 text-safe-600" />
            ) : (
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  isPlaying ? 'animate-pulse bg-safe-600' : 'bg-ink-400'
                }`}
              />
            )}
            <span className="text-sm font-bold text-ink-900">
              {videoDone
                ? '영상 시청 기준을 충족했습니다 (퀴즈 응시 가능)'
                : isPlaying
                  ? '시청 시간 기록 중...'
                  : '영상을 재생하면 시청 시간이 자동 기록됩니다'}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-ink-500">
            <span>
              {formatSeconds(watchedSeconds)} / {formatSeconds(duration)}
            </span>
            <span className="font-bold text-brand-700">({progressPercent}%)</span>
          </div>
        </div>

        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-surface-100">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              videoDone ? 'bg-safe-600' : 'bg-brand-600'
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-500">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>현재 위치 {formatSeconds(currentTime)}</span>
            <span>·</span>
            <span>최대 도달 {formatSeconds(maxReached)}</span>
            <span>·</span>
            <span>이수 기준 {course.minWatchRatio}% 이상</span>
          </div>

          <div className="flex items-center gap-2">
            {maxReached > 3 && !isPlaying && (
              <button
                type="button"
                onClick={handleResumeFromLast}
                className="inline-flex items-center gap-1 rounded-lg border border-surface-200 px-2.5 py-1 font-medium text-ink-700 hover:bg-surface-100"
              >
                <RotateCcw className="h-3 w-3" />
                이어보기
              </button>
            )}
            <button
              type="button"
              onClick={() => flushProgress(true)}
              disabled={saving}
              className="inline-flex items-center gap-1 rounded-lg border border-surface-200 px-2.5 py-1 font-medium text-ink-700 hover:bg-surface-100 disabled:opacity-50"
            >
              <Save className="h-3 w-3" />
              {saving ? '저장 중...' : lastSavedAt ? `저장됨 (${lastSavedAt})` : '진도 저장'}
            </button>
          </div>
        </div>

        {!isReviewMode && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-surface-50 px-3 py-2 text-xs text-ink-600">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warn-600" />
            <span>
              미시청 구간 빨리감기 및 배속 재생이 제한되며, 다른 탭으로 이동하면 영상이 자동
              일시정지됩니다. (No skipping / 1.0x speed only)
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
