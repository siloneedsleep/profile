import { useEffect, useRef, useState, type ReactNode } from "react";
import { BadgeCheck, Clock, Globe, Mail, MapPin, Sparkles } from "lucide-react";
import {
  siCloudflare,
  siDiscord,
  siFacebook,
  siGithub,
  siMongodb,
  siNextdotjs,
  siNodedotjs,
  siPython,
  siReact,
  siTailwindcss,
  siTypescript,
  type SimpleIcon as SimpleIconType,
} from "simple-icons";
import { profileConfig } from "../config/profile";
import { useLanyard, type DiscordStatus } from "../hooks/useLanyard";
import { AudioPlayerBar } from "./AudioPlayerBar";
import { DiscordPresenceWidget } from "./DiscordPresenceWidget";
import { SimpleIcon } from "./SimpleIcon";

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

const TECH_STACK: { label: string; icon: SimpleIconType }[] = [
  { label: "TypeScript", icon: siTypescript },
  { label: "React", icon: siReact },
  { label: "Next.js", icon: siNextdotjs },
  { label: "Node.js", icon: siNodedotjs },
  { label: "Python", icon: siPython },
  { label: "Tailwind CSS", icon: siTailwindcss },
  { label: "MongoDB", icon: siMongodb },
  { label: "Cloudflare", icon: siCloudflare },
];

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
    {
      label: "GitHub",
      href: profileConfig.socials.github,
      icon: <SimpleIcon icon={siGithub} className="h-[17px] w-[17px]" />,
    },
    {
      label: "Discord",
      href: profileConfig.socials.discord,
      icon: <SimpleIcon icon={siDiscord} className="h-[17px] w-[17px]" />,
    },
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
    {
      label: "Facebook",
      href: profileConfig.socials.facebook,
      icon: <SimpleIcon icon={siFacebook} className="h-[17px] w-[17px]" />,
    },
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

        {/* Clean 1-line bio + tech stack badges (simple-icons) */}
        <div className="space-y-2.5">
          <p className="text-center text-[13.5px] leading-relaxed text-zinc-300 sm:text-left">
            {profileConfig.bio}
          </p>
          <div
            aria-label="Tech stack"
            className="flex flex-wrap items-center justify-center gap-1.5 sm:justify-start"
          >
            {TECH_STACK.map((tech) => (
              <span
                key={tech.label}
                title={tech.label}
                className="group inline-flex items-center gap-1.5 rounded-md border border-white/[0.07] bg-white/[0.025] px-2 py-1 font-mono text-[10.5px] text-zinc-400 transition-colors hover:border-blue-400/30 hover:bg-blue-500/[0.08] hover:text-zinc-100"
              >
                <SimpleIcon
                  icon={tech.icon}
                  className="h-3 w-3 shrink-0 text-zinc-400 transition-colors group-hover:text-blue-300"
                />
                <span>{tech.label}</span>
              </span>
            ))}
          </div>
        </div>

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
