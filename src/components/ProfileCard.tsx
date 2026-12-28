import { useEffect, useRef, useState, type ReactNode } from "react";
import { BadgeCheck, Clock, Globe, Mail, MapPin, Sparkles } from "lucide-react";
import { profileConfig } from "../config/profile";
import { useLanyard, type DiscordStatus } from "../hooks/useLanyard";
import { AudioPlayerBar } from "./AudioPlayerBar";
import { DiscordPresenceWidget } from "./DiscordPresenceWidget";

interface ProfileCardProps {
  entered: boolean;
  onCopyEmail: () => void;
}

interface SocialItem {
  label: string;
  href?: string;
  onClick?: () => void;
  icon: ReactNode;
}

const STATUS_RING: Record<DiscordStatus, string> = {
  online: "ring-[#22c55e]/75",
  idle: "ring-[#f59e0b]/75",
  dnd: "ring-[#ef4444]/75",
  offline: "ring-zinc-600/70",
};

const STATUS_DOT: Record<DiscordStatus, string> = {
  online: "bg-[#22c55e]",
  idle: "bg-[#f59e0b]",
  dnd: "bg-[#ef4444]",
  offline: "bg-zinc-500",
};

const STATUS_TEXT: Record<DiscordStatus, string> = {
  online: "Online",
  idle: "Idle",
  dnd: "Do Not Disturb",
  offline: "Offline",
};

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[17px] w-[17px] fill-current" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

function DiscordIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[17px] w-[17px] fill-current" aria-hidden="true">
      <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.894.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[17px] w-[17px] fill-current" aria-hidden="true">
      <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.6v3h2.7v8h3.2Z" />
    </svg>
  );
}

export function ProfileCard({ entered, onCopyEmail }: ProfileCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const [clock, setClock] = useState("");
  const lanyard = useLanyard(profileConfig.discordUserId);

  // Live ticking clock in Asia/Ho_Chi_Minh
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: profileConfig.timezone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
    const update = () => setClock(fmt.format(new Date()));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Desktop mouse-tracking tilt + surface spotlight
  useEffect(() => {
    const card = cardRef.current;
    const spotlight = spotlightRef.current;
    if (!card || !spotlight) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let rafId = 0;
    let targetRx = 0;
    let targetRy = 0;
    let currentRx = 0;
    let currentRy = 0;

    const animateTilt = () => {
      currentRx += (targetRx - currentRx) * 0.14;
      currentRy += (targetRy - currentRy) * 0.14;
      card.style.transform = `perspective(960px) rotateX(${currentRx.toFixed(2)}deg) rotateY(${currentRy.toFixed(2)}deg)`;
      if (Math.abs(targetRx - currentRx) > 0.02 || Math.abs(targetRy - currentRy) > 0.02) {
        rafId = window.requestAnimationFrame(animateTilt);
      } else {
        rafId = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const px = x / rect.width - 0.5;
      const py = y / rect.height - 0.5;
      targetRy = px * 4.4;
      targetRx = -py * 4.4;
      spotlight.style.opacity = "1";
      spotlight.style.background = `radial-gradient(320px circle at ${x}px ${y}px, rgba(96, 165, 250, 0.12), transparent 62%)`;
      if (!rafId) rafId = window.requestAnimationFrame(animateTilt);
    };

    const onLeave = () => {
      targetRx = 0;
      targetRy = 0;
      spotlight.style.opacity = "0";
      if (!rafId) rafId = window.requestAnimationFrame(animateTilt);
    };

    card.addEventListener("pointermove", onMove, { passive: true });
    card.addEventListener("pointerleave", onLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      card.removeEventListener("pointermove", onMove);
      card.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const socials: SocialItem[] = [
    { label: "GitHub", href: profileConfig.socials.github, icon: <GitHubIcon /> },
    { label: "Discord", href: profileConfig.socials.discord, icon: <DiscordIcon /> },
    {
      label: "Portfolio",
      href: profileConfig.socials.portfolio,
      icon: <Globe className="h-[17px] w-[17px]" strokeWidth={1.5} />,
    },
    {
      label: "zyo.lol",
      href: profileConfig.socials.bio,
      icon: <Sparkles className="h-[17px] w-[17px]" strokeWidth={1.5} />,
    },
    { label: "Facebook", href: profileConfig.socials.facebook, icon: <FacebookIcon /> },
    {
      label: "Copy Email",
      onClick: onCopyEmail,
      icon: <Mail className="h-[17px] w-[17px]" strokeWidth={1.5} />,
    },
  ];

  return (
    <article
      ref={cardRef}
      className={`relative w-full max-w-md overflow-hidden rounded-2xl border border-white/10 border-t-white/[0.16] bg-zinc-950/70 p-6 shadow-[0_28px_90px_rgba(0,0,0,0.72)] backdrop-blur-xl will-change-transform sm:p-7 ${
        entered ? "card-reveal" : "opacity-0"
      }`}
    >
      {/* Mouse-tracking spotlight overlay */}
      <div
        ref={spotlightRef}
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300"
        aria-hidden="true"
      />

      <div className="relative z-10 space-y-5">
        {/* Header */}
        <header className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:gap-4 sm:text-left">
          <div className="relative mb-3.5 shrink-0 sm:mb-0">
            <img
              src={profileConfig.avatarUrl}
              alt={`${profileConfig.displayName} avatar`}
              width={76}
              height={76}
              className={`h-[76px] w-[76px] rounded-full object-cover ring-2 ring-offset-2 ring-offset-[#090a0f] transition-all duration-300 ${STATUS_RING[lanyard.status]}`}
            />
            <span
              title={STATUS_TEXT[lanyard.status]}
              className={`absolute bottom-0.5 right-0.5 h-4 w-4 rounded-full border-[3px] border-[#090a0f] ${STATUS_DOT[lanyard.status]}`}
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-center gap-1.5 sm:justify-start">
              <h1 className="font-sans text-[22px] font-semibold tracking-tight text-white">
                {profileConfig.displayName}
              </h1>
              <span
                title="Verified Developer"
                className="inline-flex text-blue-400"
                aria-label="Verified Developer"
              >
                <BadgeCheck className="h-[18px] w-[18px]" strokeWidth={1.75} />
              </span>
            </div>

            <p className="font-mono text-xs text-zinc-400">{profileConfig.handle}</p>

            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 font-mono text-[11px] text-zinc-400 sm:justify-start">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3 text-zinc-500" strokeWidth={1.5} />
                {profileConfig.location} • {profileConfig.utcLabel}
              </span>
              <span className="text-zinc-700" aria-hidden="true">
                |
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums text-zinc-300">
                <Clock className="h-3 w-3 text-blue-400/80" strokeWidth={1.5} />
                {clock || "--:--:--"}
              </span>
            </div>
          </div>
        </header>

        {/* Clean 1-line bio */}
        <p className="text-center text-[13.5px] leading-relaxed text-zinc-300 sm:text-left">
          {profileConfig.bio}
        </p>

        {/* Live Discord Presence Widget */}
        <DiscordPresenceWidget
          data={lanyard.data}
          status={lanyard.status}
          monitored={lanyard.monitored}
          loading={lanyard.loading}
        />

        {/* Social & Quick Links Row */}
        <nav
          aria-label="Social and quick links"
          className="grid grid-cols-6 gap-2 pt-0.5"
        >
          {socials.map((item, idx) => {
            const commonClass =
              "group relative flex h-10 w-full cursor-pointer items-center justify-center rounded-xl border border-white/[0.08] border-t-white/[0.13] bg-white/[0.03] text-zinc-400 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-400/35 hover:bg-blue-500/[0.09] hover:text-white hover:shadow-[0_0_20px_rgba(59,130,246,0.18)] active:translate-y-0 active:scale-95";
            const tooltipPos =
              idx === 0
                ? "left-0"
                : idx === socials.length - 1
                  ? "right-0"
                  : "left-1/2 -translate-x-1/2";
            const tooltip = (
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute -top-7 z-20 whitespace-nowrap rounded-md border border-white/12 bg-[#0a0c12]/95 px-2 py-0.5 font-mono text-[10px] text-zinc-200 opacity-0 shadow-lg transition-all duration-150 group-hover:-top-8 group-hover:opacity-100 ${tooltipPos}`}
              >
                {item.label}
              </span>
            );

            if (item.onClick) {
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  aria-label={item.label}
                  className={commonClass}
                >
                  {item.icon}
                  {tooltip}
                </button>
              );
            }

            return (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                className={commonClass}
              >
                {item.icon}
                {tooltip}
              </a>
            );
          })}
        </nav>

        {/* Compact Integrated Audio Player */}
        <AudioPlayerBar entered={entered} />
      </div>
    </article>
  );
}
