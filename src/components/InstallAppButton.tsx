"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Download, Plus, Share2, X } from "lucide-react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

function subscribeToNothing() {
  return () => {};
}

function subscribeToInstallState(onChange: () => void) {
  const displayMode = window.matchMedia("(display-mode: standalone)");
  displayMode.addEventListener("change", onChange);
  window.addEventListener("appinstalled", onChange);

  return () => {
    displayMode.removeEventListener("change", onChange);
    window.removeEventListener("appinstalled", onChange);
  };
}

function getIsInstalled() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function getIsIOS() {
  const userAgent = navigator.userAgent;
  return (
    /iPad|iPhone|iPod/.test(userAgent) ||
    (/Macintosh/.test(userAgent) && navigator.maxTouchPoints > 1)
  );
}

export default function InstallAppButton() {
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIOSInstructions, setShowIOSInstructions] = useState(false);
  const [installError, setInstallError] = useState<string | null>(null);
  const [appInstalled, setAppInstalled] = useState(false);
  const isIOS = useSyncExternalStore(subscribeToNothing, getIsIOS, () => false);
  const isInstalledInStandaloneMode = useSyncExternalStore(
    subscribeToInstallState,
    getIsInstalled,
    () => false
  );
  const isInstalled = isInstalledInStandaloneMode || appInstalled;

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    const handleAppInstalled = () => {
      setAppInstalled(true);
      setInstallPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  async function handleInstall() {
    if (!installPrompt) return;

    setInstallError(null);
    try {
      await installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      setAppInstalled(outcome === "accepted");
      setInstallPrompt(null);
    } catch (error) {
      console.error("PetCycle install prompt failed:", error);
      setInstallError(
        "Could not open the install prompt. Try your browser's Install option."
      );
    }
  }

  if (isInstalled) return null;

  return (
    <>
      <button
        type="button"
        onClick={() =>
          installPrompt
            ? void handleInstall()
            : setShowIOSInstructions(true)
        }
        aria-label="Install PetCycle"
        className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-[#143b2f]/20 px-3 py-2 text-sm font-semibold text-[#143b2f] transition-colors hover:bg-emerald-50"
      >
        <Download size={16} aria-hidden="true" />
        <span className="hidden lg:inline">Install app</span>
      </button>
      {installError && (
        <span
          role="status"
          className="fixed bottom-4 left-4 z-[100] max-w-xs rounded-lg bg-white px-3 py-2 text-xs text-red-700 shadow-lg"
        >
          {installError}
        </span>
      )}
      {showIOSInstructions && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/50 p-4 sm:items-center">
          <button
            type="button"
            className="absolute inset-0"
            aria-label="Close install instructions"
            onClick={() => setShowIOSInstructions(false)}
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-petcycle-title"
            className="relative w-full max-w-sm rounded-2xl bg-white p-6 text-slate-800 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setShowIOSInstructions(false)}
              aria-label="Close install instructions"
              className="absolute right-4 top-4 rounded-full p-2 text-slate-500 hover:bg-slate-100"
            >
              <X size={18} aria-hidden="true" />
            </button>
            <h2
              id="install-petcycle-title"
              className="mb-3 pr-8 text-lg font-bold text-[#143b2f]"
            >
              Add PetCycle to your Home Screen
            </h2>
            <ol className="space-y-3 text-sm leading-6">
              {isIOS ? (
                <>
                  <li className="flex items-center gap-2">
                    1. Tap your browser&apos;s Share button
                    <Share2 size={17} aria-hidden="true" />
                  </li>
                  <li className="flex items-center gap-2">
                    2. Choose “Add to Home Screen”
                    <Plus size={17} aria-hidden="true" />
                  </li>
                  <li>3. Tap Add to finish.</li>
                </>
              ) : (
                <li>
                  Open your browser menu and choose “Install PetCycle” or “Add
                  to Home Screen.” If no install option appears, try Chrome or
                  Edge on desktop or Android.
                </li>
              )}
            </ol>
          </section>
        </div>
      )}
    </>
  );
}
