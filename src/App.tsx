import { useCallback, useEffect, useRef, useState } from "react";
import { AmbientBackground } from "./components/AmbientBackground";
import { ClickRippleFx } from "./components/ClickRippleFx";
import { EntryTerminalGate } from "./components/EntryTerminalGate";
import { ProfileCard } from "./components/ProfileCard";
import { Toast } from "./components/Toast";
import { profileConfig } from "./config/profile";

export default function App() {
  const [entered, setEntered] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Pause CSS animations when tab is hidden
  useEffect(() => {
    const syncVisibility = () => {
      document.body.classList.toggle("is-tab-hidden", document.hidden);
    };
    document.addEventListener("visibilitychange", syncVisibility);
    syncVisibility();
    return () => document.removeEventListener("visibilitychange", syncVisibility);
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2400);
  }, []);

  const handleCopyEmail = useCallback(async () => {
    const email = profileConfig.socials.email;
    try {
      await navigator.clipboard.writeText(email);
      showToast(`Copied ${email}`);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = email;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
        showToast(`Copied ${email}`);
      } catch {
        showToast(email);
      } finally {
        textarea.remove();
      }
    }
  }, [showToast]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  return (
    <>
      <AmbientBackground />

      <main
        className="flex min-h-[100svh] items-center justify-center px-4 py-10 sm:px-6"
        aria-hidden={!entered}
        inert={!entered}
      >
        <ProfileCard entered={entered} onCopyEmail={handleCopyEmail} />
      </main>

      <EntryTerminalGate onEnter={() => setEntered(true)} />
      <ClickRippleFx />
      <Toast message={toast} />
    </>
  );
}
