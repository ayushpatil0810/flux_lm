"use client";

import * as React from "react";

import {
  ScrollFade,
  useScrollFade,
} from "@/components/foundations/scroll-fade/scroll-fade";
import { cx } from "@/utils/cx";

interface TranscriptItem {
  timestamp?: string;
  seconds?: number;
  text: string;
}

interface YTPlayer {
  getCurrentTime: () => number;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        elementIdOrElement: string | HTMLElement,
        options: {
          videoId?: string;
          playerVars?: Record<string, unknown>;
          events?: {
            onReady?: (event: { target: YTPlayer }) => void;
            onStateChange?: (event: { data: number; target: YTPlayer }) => void;
          };
        },
      ) => YTPlayer;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

function extractYoutubeVideoId(url: string): string {
  let videoId = "";
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "youtu.be") {
      videoId = parsed.pathname.slice(1);
    } else if (parsed.hostname.includes("youtube.com")) {
      videoId = parsed.searchParams.get("v") || "";
      if (!videoId && parsed.pathname.includes("/shorts/")) {
        videoId = parsed.pathname.split("/shorts/")[1]?.split("/")[0] || "";
      } else if (!videoId && parsed.pathname.includes("/embed/")) {
        videoId = parsed.pathname.split("/embed/")[1]?.split("/")[0] || "";
      }
    }
  } catch {
    // ignore
  }

  if (!videoId) {
    const match = url.match(
      /(?:youtu\.be\/|v\/|embed\/|watch\?v=|shorts\/)([a-zA-Z0-9_-]{11})/i,
    );
    videoId = match ? match[1] : "";
  }
  return videoId;
}

function formatSecondsToTimestamp(totalSeconds: number): string {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(sec / 3600);
  const minutes = Math.floor((sec % 3600) / 60);
  const seconds = sec % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return hours > 0
    ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
    : `${pad(minutes)}:${pad(seconds)}`;
}

function parseTimeStringToSeconds(timeStr: string): number {
  const parts = timeStr.split(":").map((p) => parseInt(p, 10));
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  return 0;
}

function parseYoutubeTranscript(content: string): TranscriptItem[] {
  if (!content) return [];
  const lines = content.split("\n");
  const parsedLines: Array<{ rawSeconds: number | null; text: string }> = [];

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;
    const match = trimmed.match(/^\[(\d{1,2}:\d{2}(?::\d{2})?)\]\s*(.*)$/);
    if (match) {
      parsedLines.push({
        rawSeconds: parseTimeStringToSeconds(match[1]),
        text: match[2],
      });
    } else {
      parsedLines.push({ rawSeconds: null, text: trimmed });
    }
  }

  const timestampItems = parsedLines.filter(
    (item): item is { rawSeconds: number; text: string } =>
      item.rawSeconds !== null,
  );

  const hasDiscontinuity = timestampItems.some((item, idx) => {
    if (item.rawSeconds > 1000) {
      for (
        let j = idx + 1;
        j < Math.min(timestampItems.length, idx + 50);
        j++
      ) {
        if (
          timestampItems[j].rawSeconds < item.rawSeconds &&
          timestampItems[j].rawSeconds < 1000
        ) {
          return true;
        }
      }
    }
    return false;
  });

  const allHugeEarly =
    timestampItems.length > 1 &&
    timestampItems[0].rawSeconds === 0 &&
    timestampItems[1].rawSeconds > 1000 &&
    timestampItems[1].rawSeconds <= 100000;

  const isCorrupted = hasDiscontinuity || allHugeEarly;

  return parsedLines.map((item) => {
    if (item.rawSeconds === null) return { text: item.text };

    let actualSeconds = item.rawSeconds;
    if (isCorrupted && item.rawSeconds >= 1000 && item.rawSeconds <= 100000) {
      actualSeconds = Math.round(item.rawSeconds / 1000);
    }

    return {
      timestamp: formatSecondsToTimestamp(actualSeconds),
      seconds: actualSeconds,
      text: item.text,
    };
  });
}

let apiPromise: Promise<void> | null = null;

function loadYouTubeIframeAPI(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.YT && window.YT.Player) return Promise.resolve();

  if (!apiPromise) {
    apiPromise = new Promise((resolve) => {
      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevCallback?.();
        resolve();
      };

      const existingScript = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]',
      );
      if (!existingScript) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        document.head.appendChild(tag);
      }
    });
  }

  return apiPromise;
}

export function YouTubePlayerView({
  url,
  title,
  content,
  timestamp,
}: {
  timestamp?: string;
  url: string;
  title: string;
  content?: string | null;
}) {
  const videoId = React.useMemo(() => extractYoutubeVideoId(url), [url]);
  const transcript = React.useMemo(
    () => (content ? parseYoutubeTranscript(content) : []),
    [content],
  );

  const containerId = React.useId().replace(/:/g, "_");
  const playerContainerRef = React.useRef<HTMLDivElement>(null);
  const playerRef = React.useRef<YTPlayer | null>(null);
  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const itemRefs = React.useRef<Map<number, HTMLDivElement>>(new Map());
  const fade = useScrollFade();

  const [isPlaying, setIsPlaying] = React.useState(false);
  const start = timestamp ? parseTimeStringToSeconds(timestamp) : 0;
  const [currentTime, setCurrentTime] = React.useState(start);
  const [apiReady, setApiReady] = React.useState(false);
  const [fallbackSeekSeconds, setFallbackSeekSeconds] = React.useState<
    number | null
  >(null);

  React.useEffect(() => {
    let mounted = true;
    loadYouTubeIframeAPI().then(() => {
      if (mounted) setApiReady(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  React.useEffect(() => {
    if (!apiReady || !videoId || !playerContainerRef.current) return;
    let isCancelled = false;

    if (playerRef.current) {
      try {
        playerRef.current.destroy();
      } catch {
        // ignore
      }
      playerRef.current = null;
    }

    const elementId = `yt-embed-${containerId}`;
    const targetDiv = document.createElement("div");
    targetDiv.id = elementId;
    targetDiv.className = "h-full w-full border-0";
    playerContainerRef.current.innerHTML = "";
    playerContainerRef.current.appendChild(targetDiv);

    try {
      new window.YT!.Player(elementId, {
        videoId,
        playerVars: {
          start,
          autoplay: 0,
          rel: 0,
          modestbranding: 1,
          enablejsapi: 1,
          origin:
            typeof window !== "undefined" ? window.location.origin : undefined,
        },
        events: {
          onReady: (event) => {
            if (!isCancelled) playerRef.current = event.target;
          },
          onStateChange: (event) => {
            if (!isCancelled) setIsPlaying(event.data === 1);
          },
        },
      });
    } catch {
      // Fallback renders below
    }

    return () => {
      isCancelled = true;
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
      }
    };
  }, [apiReady, videoId, containerId, start]);

  React.useEffect(() => {
    if (isPlaying && playerRef.current) {
      timerRef.current = setInterval(() => {
        try {
          const t = playerRef.current?.getCurrentTime();
          if (typeof t === "number" && !Number.isNaN(t)) setCurrentTime(t);
        } catch {
          // ignore
        }
      }, 250);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isPlaying]);

  const activeIndex = React.useMemo(() => {
    if (transcript.length === 0) return -1;
    let candidate = -1;
    for (let i = 0; i < transcript.length; i++) {
      const sec = transcript[i].seconds;
      if (typeof sec === "number") {
        if (currentTime >= sec) candidate = i;
        else break;
      }
    }
    return candidate;
  }, [transcript, currentTime]);

  React.useEffect(() => {
    if (activeIndex >= 0 && isPlaying && scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const el = itemRefs.current.get(activeIndex);
      if (el) {
        const targetScrollTop =
          el.offsetTop - Math.floor(container.clientHeight * 0.35);
        container.scrollTo({
          top: Math.max(0, targetScrollTop),
          behavior: "smooth",
        });
      }
    }
  }, [activeIndex, isPlaying]);

  const handleSeek = React.useCallback((seconds: number) => {
    if (playerRef.current) {
      try {
        playerRef.current.seekTo(seconds, true);
        playerRef.current.playVideo();
        setCurrentTime(seconds);
        return;
      } catch {
        // ignore
      }
    }
    setFallbackSeekSeconds(seconds);
  }, []);

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden p-3">
      {/* Player */}
      <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-2xl bg-background-primary-default shadow-xs">
        <div ref={playerContainerRef} className="h-full w-full" />
        {!apiReady ? (
          <iframe
            src={
              videoId
                ? `https://www.youtube.com/embed/${videoId}${
                    fallbackSeekSeconds !== null
                      ? `?start=${Math.floor(fallbackSeekSeconds)}&autoplay=1`
                      : "?start=" + start
                  }`
                : url
            }
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : null}
      </div>

      {/* Synchronized Transcript */}
      {transcript.length > 0 ? (
        <div className="mt-3 flex min-h-0 flex-1 flex-col overflow-hidden border-t border-separator-border pt-2.5">
          <div className="mb-1.5 flex shrink-0 items-center justify-between px-1">
            <span className="text-caption-1-semibold text-text-tertiary">
              Transcript
            </span>
          </div>

          <div className="relative min-h-0 flex-1">
            <div
              ref={scrollContainerRef}
              onScroll={fade.onScroll}
              className="h-full space-y-1 overflow-y-auto pe-1"
            >
              {transcript.map((item, index) => {
                const isActive = index === activeIndex;
                return (
                  <div
                    key={index}
                    ref={(el) => {
                      if (el) itemRefs.current.set(index, el);
                      else itemRefs.current.delete(index);
                    }}
                    onClick={() => {
                      if (typeof item.seconds === "number") {
                        handleSeek(item.seconds);
                      }
                    }}
                    className={cx(
                      "group relative flex cursor-pointer items-start gap-2.5 rounded-xl px-2.5 py-1.5 transition-colors select-text",
                      isActive
                        ? "bg-background-primary-default shadow-2xs"
                        : isPlaying
                          ? "opacity-60 hover:bg-background-secondary-hover hover:opacity-100"
                          : "hover:bg-background-secondary-hover",
                    )}
                  >
                    <div
                      aria-hidden
                      className={cx(
                        "absolute start-0 top-1.5 bottom-1.5 w-0.5 rounded-full transition-opacity",
                        isActive ? "bg-accent-500 opacity-100" : "opacity-0",
                      )}
                    />

                    {item.timestamp ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (typeof item.seconds === "number") {
                            handleSeek(item.seconds);
                          }
                        }}
                        title={`Jump to ${item.timestamp}`}
                        className={cx(
                          "shrink-0 rounded-md px-1.5 py-0.5 font-mono text-caption-1-medium select-none",
                          isActive
                            ? "bg-badge-new-background text-badge-new-text"
                            : "bg-background-primary-default text-text-tertiary group-hover:text-text-primary",
                        )}
                      >
                        {item.timestamp}
                      </button>
                    ) : null}

                    <p
                      className={cx(
                        "flex-1 text-body-2-regular leading-relaxed",
                        isActive ? "text-text-primary" : "text-text-secondary",
                      )}
                    >
                      {item.text}
                    </p>
                  </div>
                );
              })}
            </div>
            <ScrollFade
              progress={fade.progress}
              surfaceClassName="from-background-secondary-default"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
