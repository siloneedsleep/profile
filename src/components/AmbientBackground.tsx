import { useEffect, useRef } from "react";
import { profileConfig } from "../config/profile";

function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(url);
}

export function AmbientBackground() {
  const glowRef = useRef<HTMLDivElement>(null);
  const mediaUrl = profileConfig.backgroundMediaUrl.trim();

  useEffect(() => {
    const glow = glowRef.current;
    if (!glow || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }

    let rafId = 0;
    let currentX = window.innerWidth / 2;
    let currentY = window.innerHeight / 2;
    let targetX = currentX;
    let targetY = currentY;
    let active = false;

    const tick = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;
      currentX += dx * 0.1;
      currentY += dy * 0.1;
      glow.style.transform = `translate3d(${currentX - 240}px, ${currentY - 240}px, 0)`;

      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!active) {
        active = true;
        currentX = targetX;
        currentY = targetY;
        glow.style.opacity = "1";
      }
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onMouseLeave = () => {
      active = false;
      glow.style.opacity = "0";
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onMouseLeave);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#07070A]"
      aria-hidden="true"
    >
      {/* Optional ambient looping background video / GIF */}
      {mediaUrl ? (
        isVideoUrl(mediaUrl) ? (
          <video
            src={mediaUrl}
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 h-full w-full object-cover opacity-25"
          />
        ) : (
          <img
            src={mediaUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-25"
          />
        )
      ) : null}

      {/* Deep-blue nocturnal radial glows */}
      <div
        className="glow-drift-a absolute -top-40 left-1/2 h-[540px] w-[760px] -translate-x-1/2 rounded-full blur-[120px]"
        style={{
          background:
            "radial-gradient(closest-side, rgba(29, 78, 216, 0.16), rgba(30, 58, 138, 0.06) 58%, transparent 100%)",
        }}
      />
      <div
        className="glow-drift-b absolute -bottom-48 -right-24 h-[480px] w-[600px] rounded-full blur-[120px]"
        style={{
          background:
            "radial-gradient(closest-side, rgba(14, 116, 144, 0.11), rgba(15, 23, 42, 0.04) 60%, transparent 100%)",
        }}
      />

      {/* Subtle dot grid with radial vignette mask */}
      <div className="ambient-grid absolute inset-0 opacity-70" />

      {/* Desktop cursor-following deep-blue spotlight */}
      <div
        ref={glowRef}
        className="absolute left-0 top-0 h-[480px] w-[480px] rounded-full opacity-0 transition-opacity duration-500 will-change-transform"
        style={{
          background:
            "radial-gradient(closest-side, rgba(59, 130, 246, 0.11), rgba(30, 64, 175, 0.03) 55%, transparent 100%)",
        }}
      />

      {/* Fine film-grain noise overlay */}
      <div className="film-grain absolute inset-0 opacity-[0.035]" />

      {/* Subtle bottom/edge vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 75% at 50% 50%, transparent 45%, rgba(5, 5, 7, 0.65) 100%)",
        }}
      />
    </div>
  );
}
