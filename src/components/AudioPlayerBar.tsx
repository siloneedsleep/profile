import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { profileConfig } from "../config/profile";

interface AudioPlayerBarProps {
  entered: boolean;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

const BAR_FALLBACK_DELAYS = ["0ms", "160ms", "320ms", "120ms"];

export function AudioPlayerBar({ entered }: AudioPlayerBarProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const eqRafRef = useRef<number>(0);
  const fadeRafRef = useRef<number>(0);
  const lastVolRef = useRef<number>(profileConfig.audio.targetVolume);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [hasAnalyser, setHasAnalyser] = useState(false);

  const ensureAnalyser = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || analyserRef.current) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      const source = ctx.createMediaElementSource(audio);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.78;
      source.connect(analyser);
      analyser.connect(ctx.destination);
      ctxRef.current = ctx;
      analyserRef.current = analyser;
      setHasAnalyser(true);
    } catch {
      // Fallback to CSS equalizer animation if Web Audio cannot attach
    }
  }, []);

  const stopEqLoop = useCallback(() => {
    if (eqRafRef.current) {
      window.cancelAnimationFrame(eqRafRef.current);
      eqRafRef.current = 0;
    }
  }, []);

  const startEqLoop = useCallback(() => {
    const analyser = analyserRef.current;
    if (!analyser || eqRafRef.current) return;
    const bins = new Uint8Array(analyser.frequencyBinCount);
    const sampleIndices = [1, 3, 6, 10];

    const render = () => {
      if (document.hidden || !analyserRef.current) {
        eqRafRef.current = 0;
        return;
      }
      analyser.getByteFrequencyData(bins);
      for (let i = 0; i < 4; i++) {
        const el = barRefs.current[i];
        if (!el) continue;
        const val = bins[sampleIndices[i]] / 255;
        const scale = Math.max(0.22, Math.min(1, 0.22 + val * 0.92));
        el.style.transform = `scaleY(${scale.toFixed(3)})`;
      }
      eqRafRef.current = window.requestAnimationFrame(render);
    };

    eqRafRef.current = window.requestAnimationFrame(render);
  }, []);

  const fadeVolumeTo = useCallback((target: number, durationMs: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (fadeRafRef.current) window.cancelAnimationFrame(fadeRafRef.current);

    const startVol = audio.volume;
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      audio.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * eased));
      if (progress < 1) {
        fadeRafRef.current = window.requestAnimationFrame(step);
      } else {
        fadeRafRef.current = 0;
      }
    };

    fadeRafRef.current = window.requestAnimationFrame(step);
  }, []);

  const playAudio = useCallback(
    async (withFade = false) => {
      const audio = audioRef.current;
      if (!audio) return;
      ensureAnalyser();
      if (ctxRef.current?.state === "suspended") {
        ctxRef.current.resume().catch(() => {});
      }
      if (withFade && !audio.muted) {
        audio.volume = 0;
      }
      try {
        await audio.play();
        if (withFade && !audio.muted) {
          fadeVolumeTo(lastVolRef.current, profileConfig.audio.fadeDurationMs);
        }
      } catch {
        setIsPlaying(false);
      }
    },
    [ensureAnalyser, fadeVolumeTo],
  );

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      void playAudio(false);
    } else {
      audio.pause();
    }
  }, [playAudio]);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.muted || audio.volume === 0) {
      audio.muted = false;
      audio.volume = lastVolRef.current || profileConfig.audio.targetVolume;
      setIsMuted(false);
    } else {
      if (audio.volume > 0) lastVolRef.current = audio.volume;
      audio.muted = true;
      setIsMuted(true);
    }
  }, []);

  const handleSeek = (e: MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * audio.duration;
    setCurrentTime(audio.currentTime);
  };

  // Start audio with smooth fade-in once terminal gate is entered
  useEffect(() => {
    if (!entered) return;
    void playAudio(true);
  }, [entered, playAudio]);

  // Wire equalizer loop to playback & tab visibility
  useEffect(() => {
    if (isPlaying && hasAnalyser && !document.hidden) {
      startEqLoop();
    } else {
      stopEqLoop();
    }
    const onVis = () => {
      if (document.hidden) {
        stopEqLoop();
      } else if (isPlaying && hasAnalyser) {
        startEqLoop();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      stopEqLoop();
    };
  }, [isPlaying, hasAnalyser, startEqLoop, stopEqLoop]);

  // Keyboard shortcuts once entered
  useEffect(() => {
    if (!entered) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button, input, textarea, [role='slider']")) return;
      if (e.key === " ") {
        e.preventDefault();
        togglePlay();
      } else if (e.key.toLowerCase() === "m") {
        e.preventDefault();
        toggleMute();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [entered, togglePlay, toggleMute]);

  // Cleanup animation frames & AudioContext
  useEffect(() => {
    return () => {
      if (fadeRafRef.current) window.cancelAnimationFrame(fadeRafRef.current);
      if (eqRafRef.current) window.cancelAnimationFrame(eqRafRef.current);
      ctxRef.current?.close().catch(() => {});
    };
  }, []);

  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="border-t border-white/[0.08] pt-4">
      <audio
        ref={audioRef}
        src={profileConfig.audio.src}
        loop
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
      />

      <div className="flex items-center gap-3">
        {/* Play / Pause */}
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? "Pause audio" : "Play audio"}
          className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-200 transition-colors hover:border-blue-400/35 hover:bg-white/[0.08] hover:text-white active:scale-95"
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5" strokeWidth={1.75} />
          ) : (
            <Play className="h-3.5 w-3.5 translate-x-[0.5px]" strokeWidth={1.75} />
          )}
        </button>

        {/* Track meta + progress line */}
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    ref={(el) => {
                      barRefs.current[i] = el;
                    }}
                    className={`w-[2px] rounded-full bg-blue-400/90 transition-transform duration-100 ${
                      !hasAnalyser && isPlaying ? "eq-bar-fallback" : ""
                    }`}
                    style={{
                      height: "12px",
                      transform: isPlaying ? undefined : "scaleY(0.24)",
                      transformOrigin: "bottom center",
                      animationDelay: BAR_FALLBACK_DELAYS[i],
                    }}
                  />
                ))}
              </div>
              <span className="truncate text-xs font-medium text-zinc-200">
                {profileConfig.audio.title}
              </span>
              <span className="hidden truncate font-mono text-[10.5px] text-zinc-500 sm:inline">
                {profileConfig.audio.artist}
              </span>
            </div>
            <span className="shrink-0 font-mono text-[10px] tabular-nums text-zinc-500">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div
            role="slider"
            tabIndex={0}
            aria-label="Audio seek progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pct)}
            onClick={handleSeek}
            className="group relative flex h-2 cursor-pointer items-center"
          >
            <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/[0.1]">
              <div
                className="h-full rounded-full bg-blue-400/85 transition-[width] duration-150 ease-linear group-hover:bg-blue-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Mute toggle */}
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? "Unmute audio" : "Mute audio"}
          className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg border border-transparent text-zinc-400 transition-colors hover:border-white/10 hover:bg-white/[0.06] hover:text-zinc-100 active:scale-95"
        >
          {isMuted ? (
            <VolumeX className="h-4 w-4" strokeWidth={1.5} />
          ) : (
            <Volume2 className="h-4 w-4" strokeWidth={1.5} />
          )}
        </button>
      </div>
    </div>
  );
}
