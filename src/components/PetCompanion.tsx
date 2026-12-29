"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bone,
  Check,
  Coins,
  Flame,
  Gamepad2,
  Heart,
  PawPrint,
  Play,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import PetStore from "@/components/PetStore";
import { PET_AD_FOOD_BUNDLES, PET_STORE_ITEMS } from "@/lib/pet-game";
import type { PetAdFoodBundleId, PetGameProgress } from "@/lib/types";

interface PetCompanionProps {
  name: string;
  isLoggedIn: boolean;
  isLoading: boolean;
  progress: PetGameProgress;
  saveError: string | null;
  onFeed: () => boolean;
  onPlay: () => boolean;
  onExchangePoints: () => boolean;
  onExchangeAdFoodBundle: (bundleId: PetAdFoodBundleId) => boolean;
  onEarnAdCredit: () => boolean;
  onPurchaseStoreItem: (itemId: string) => boolean;
  onEquipStoreItem: (itemId: string) => boolean;
}

function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isStreakActive(lastFedDate: string | null): boolean {
  if (!lastFedDate) return false;
  const today = getLocalDateKey();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return lastFedDate === today || lastFedDate === getLocalDateKey(yesterday);
}

export default function PetCompanion({
  name,
  isLoggedIn,
  isLoading,
  progress,
  saveError,
  onFeed,
  onPlay,
  onExchangePoints,
  onExchangeAdFoodBundle,
  onEarnAdCredit,
  onPurchaseStoreItem,
  onEquipStoreItem,
}: PetCompanionProps) {
  const [message, setMessage] = useState("");
  const [isWatchingAd, setIsWatchingAd] = useState(false);
  const [activeView, setActiveView] = useState<"pet" | "store">("pet");
  const [petIsUsingChair, setPetIsUsingChair] = useState(false);
  const adTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fedToday = progress.lastFedDate === getLocalDateKey();
  const visibleStreak = isStreakActive(progress.lastFedDate)
    ? progress.streakDays
    : 0;
  const equippedFurniture = PET_STORE_ITEMS.find(
    (item) => item.id === progress.equippedFurnitureId
  );
  const equippedToy = PET_STORE_ITEMS.find(
    (item) => item.id === progress.equippedToyId
  );
  const equippedAccessory = PET_STORE_ITEMS.find(
    (item) => item.id === progress.equippedAccessoryId
  );
  const equippedWallpaper = PET_STORE_ITEMS.find(
    (item) => item.id === progress.equippedWallpaperId
  );

  useEffect(
    () => () => {
      if (adTimeout.current) clearTimeout(adTimeout.current);
    },
    []
  );

  useEffect(() => {
    if (equippedFurniture?.petUse !== "chair") return;

    let sittingTimeout: ReturnType<typeof setTimeout> | null = null;
    const chairInterval = setInterval(() => {
      setPetIsUsingChair(true);
      sittingTimeout = setTimeout(() => setPetIsUsingChair(false), 4000);
    }, 12_000);

    return () => {
      clearInterval(chairInterval);
      if (sittingTimeout) clearTimeout(sittingTimeout);
    };
  }, [equippedFurniture?.id, equippedFurniture?.petUse]);

  const handleFeed = () => {
    if (fedToday) {
      setMessage("You’ve fed your pet today. Come back tomorrow to keep the streak going.");
      return;
    }
    if (progress.foodServings < 1) {
      setMessage("Get a serving of food first, then you can feed your pet.");
      return;
    }
    setMessage(
      onFeed()
        ? `Yum! ${name} is fed. Your streak is now ${visibleStreak + 1} ${visibleStreak === 0 ? "day" : "days"}.`
        : "Pet progress could not be saved. Please try again."
    );
  };

  const handlePlay = () => {
    setMessage(
      onPlay()
        ? `${name} loved playtime${equippedToy ? ` with the ${equippedToy.name}` : ""}! Happiness went up.`
        : "Pet progress could not be saved. Please try again."
    );
  };

  const handleWatchAd = () => {
    if (isWatchingAd || !isLoggedIn) return;
    setMessage("");
    setIsWatchingAd(true);
    adTimeout.current = setTimeout(() => {
      const earned = onEarnAdCredit();
      setIsWatchingAd(false);
      setMessage(
        earned
          ? "Ad preview complete! You earned 1 ad credit."
          : "The ad reward could not be saved. Please try again."
      );
    }, 2500);
  };

  const loginPrompt = (
    <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-center">
      <PawPrint className="mx-auto h-6 w-6 text-amber-700" />
      <h3 className="mt-2 text-sm font-extrabold text-[#143b2f]">
        Log in to care for your pet
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-slate-600">
        Pet progress is saved to your account on this device.
      </p>
      <Link
        href="/"
        className="mt-3 inline-flex rounded-full bg-[#143b2f] px-4 py-2 text-xs font-bold text-white"
      >
        Log in to continue
      </Link>
    </section>
  );

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-700">
            Your little buddy
          </p>
          <h2 className="mt-1 text-xl font-extrabold text-[#143b2f]">
            {activeView === "pet" ? "Meet your pet" : "Pet store"}
          </h2>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-extrabold text-orange-700">
          <Flame className="h-4 w-4" />
          {visibleStreak} day streak
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-200/70 p-1" role="tablist" aria-label="Pet and store">
        <button
          type="button"
          role="tab"
          aria-selected={activeView === "pet"}
          onClick={() => setActiveView("pet")}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
            activeView === "pet" ? "bg-white text-[#143b2f] shadow-sm" : "text-slate-500"
          }`}
        >
          <PawPrint className="h-4 w-4" />
          My pet
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeView === "store"}
          onClick={() => setActiveView("store")}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
            activeView === "store" ? "bg-white text-[#143b2f] shadow-sm" : "text-slate-500"
          }`}
        >
          <ShoppingBag className="h-4 w-4" />
          Store
        </button>
      </div>

      {activeView === "pet" && (
        <>
          <section className="overflow-hidden rounded-3xl border border-emerald-100 bg-gradient-to-br from-[#143b2f] to-[#1d634c] p-5 text-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-emerald-200">Your pet</p>
                <h3 className="mt-0.5 text-lg font-extrabold">{name}</h3>
              </div>
              <div className="flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold text-emerald-100">
                <Heart className="h-3.5 w-3.5 fill-current" />
                {progress.happiness}% happy
              </div>
            </div>

            <div
              className="relative my-5 flex h-48 items-center justify-center overflow-hidden rounded-2xl"
              style={{
                backgroundColor: equippedWallpaper?.wallpaperColor ?? "#e8f4ec",
              }}
            >
              <div className="absolute inset-x-0 bottom-0 h-9 bg-white/45" />
              {equippedFurniture && (
                <span
                  className="absolute bottom-1 left-1/2 z-0 -translate-x-1/2 text-4xl"
                  aria-label={equippedFurniture.name}
                  title={equippedFurniture.name}
                >
                  {equippedFurniture.icon}
                </span>
              )}
              {petIsUsingChair && equippedFurniture?.petUse === "chair" && (
                <span className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-1 text-[9px] font-bold text-[#143b2f]">
                  {name} is taking a seat
                </span>
              )}
              <div
                className={`relative z-10 flex h-36 w-36 animate-float items-center justify-center rounded-full bg-gradient-to-br from-amber-100 via-orange-100 to-rose-200 shadow-[0_14px_40px_rgba(0,0,0,0.2)] transition-transform ${
                  petIsUsingChair && equippedFurniture?.petUse === "chair"
                    ? "translate-y-2 scale-95"
                    : ""
                }`}
              >
                {equippedAccessory && (
                  <span
                    className="absolute -top-5 z-20 text-3xl"
                    aria-label={equippedAccessory.name}
                    title={equippedAccessory.name}
                  >
                    {equippedAccessory.icon}
                  </span>
                )}
                <span className="absolute left-7 top-[3.1rem] h-3 w-2.5 rounded-full bg-[#143b2f]" />
                <span className="absolute right-7 top-[3.1rem] h-3 w-2.5 rounded-full bg-[#143b2f]" />
                <span className="absolute left-[2.4rem] top-[4.5rem] h-2 w-3 rounded-full bg-rose-300/80" />
                <span className="absolute right-[2.4rem] top-[4.5rem] h-2 w-3 rounded-full bg-rose-300/80" />
                <span className="absolute top-[4.2rem] h-2 w-2 rotate-45 rounded-sm bg-rose-400" />
                <span className="absolute top-[4.5rem] h-3 w-5 rounded-b-full border-b-[2.5px] border-[#143b2f]" />
                <PawPrint className="absolute bottom-3 right-4 h-5 w-5 rotate-12 text-[#143b2f]/25" />
              </div>
              {equippedToy && (
                <span className="absolute bottom-1 right-2 rounded-full bg-white/90 px-2 py-1 text-[9px] font-bold text-[#143b2f]">
                  {equippedToy.icon} {equippedToy.name}
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-[10px] font-semibold text-emerald-100">
                <span>Happiness</span>
                <span>{progress.happiness}/100</span>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-black/20"
                role="progressbar"
                aria-label="Pet happiness"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress.happiness}
              >
                <div
                  className="h-full rounded-full bg-amber-300 transition-all"
                  style={{ width: `${progress.happiness}%` }}
                />
              </div>
            </div>
          </section>

          {!isLoggedIn ? (
            loginPrompt
          ) : isLoading ? (
            <div className="rounded-2xl bg-white p-4 text-center text-xs text-slate-500">
              Loading your pet progress…
            </div>
          ) : (
            <>
              <section className="grid grid-cols-3 gap-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-3 text-center">
                  <Coins className="mx-auto h-4 w-4 text-emerald-700" />
                  <div className="mt-1 text-lg font-extrabold text-[#143b2f]">
                    {progress.recyclingPoints}
                  </div>
                  <div className="text-[9px] font-semibold text-slate-500">
                    Bottle points
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-3 text-center">
                  <Sparkles className="mx-auto h-4 w-4 text-violet-600" />
                  <div className="mt-1 text-lg font-extrabold text-[#143b2f]">
                    {progress.adCredits}
                  </div>
                  <div className="text-[9px] font-semibold text-slate-500">
                    Ad credits
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-3 text-center">
                  <Bone className="mx-auto h-4 w-4 text-orange-600" />
                  <div className="mt-1 text-lg font-extrabold text-[#143b2f]">
                    {progress.foodServings}
                  </div>
                  <div className="text-[9px] font-semibold text-slate-500">
                    Food servings
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#143b2f]">
                      Get pet food
                    </h3>
                    <p className="text-[10px] text-slate-500">
                      Trade bottle points or ad credits for servings.
                    </p>
                  </div>
                  <Bone className="h-5 w-5 text-orange-600" />
                </div>

                <div className="space-y-2.5">
                  <div className="rounded-xl bg-emerald-50 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-[#143b2f]">
                          Recycle bottles
                        </div>
                        <div className="mt-0.5 text-[10px] text-slate-600">
                          Trade 5 bottle points for 1 serving.
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={progress.recyclingPoints < 5 || isLoading}
                        onClick={() =>
                          setMessage(
                            onExchangePoints()
                              ? "One food serving added!"
                              : "Could not exchange points. Please try again."
                          )
                        }
                        className="shrink-0 rounded-full bg-[#143b2f] px-3 py-2 text-[10px] font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Exchange
                      </button>
                    </div>
                  </div>

                  <div className="rounded-xl bg-violet-50 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-[#143b2f]">
                          Rewarded ad
                        </div>
                        <div className="mt-0.5 text-[10px] text-slate-600">
                          Watch a short ad preview to earn 1 credit.
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={isWatchingAd || isLoading}
                        onClick={handleWatchAd}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full bg-violet-700 px-3 py-2 text-[10px] font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <Play className="h-3 w-3 fill-current" />
                        {isWatchingAd ? "Playing…" : "Watch ad"}
                      </button>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-1.5">
                      {PET_AD_FOOD_BUNDLES.map((bundle) => (
                        <button
                          key={bundle.id}
                          type="button"
                          disabled={progress.adCredits < bundle.adCredits || isLoading}
                          onClick={() =>
                            setMessage(
                              onExchangeAdFoodBundle(bundle.id)
                                ? `${bundle.foodServings} food ${bundle.foodServings === 1 ? "serving" : "servings"} added!`
                                : "Could not exchange ad credits. Please try again."
                            )
                          }
                          className="flex min-h-16 flex-col items-center justify-center rounded-xl border border-violet-200 bg-white px-1.5 py-2 text-center transition hover:border-violet-400 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <span className="text-[10px] font-extrabold text-violet-900">
                            {bundle.adCredits} credits
                          </span>
                          <span className="text-[9px] text-slate-600">
                            {bundle.foodServings} {bundle.foodServings === 1 ? "serving" : "servings"}
                          </span>
                          <span className="mt-0.5 text-[8px] font-bold text-violet-700">
                            {bundle.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              <section className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={progress.foodServings < 1 || fedToday || isLoading}
                  onClick={handleFeed}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-[#A32801] px-3 py-3 text-xs font-extrabold text-white shadow-sm transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {fedToday ? <Check className="h-4 w-4" /> : <Bone className="h-4 w-4" />}
                  {fedToday ? "Fed today" : "Feed pet"}
                </button>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handlePlay}
                  className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-3 text-xs font-extrabold text-[#143b2f] transition active:scale-[0.98] disabled:opacity-45"
                >
                  <Gamepad2 className="h-4 w-4" />
                  Play together
                </button>
              </section>

              {(message || saveError) && (
                <p
                  role="status"
                  className={`rounded-xl px-3 py-2 text-center text-[11px] ${
                    saveError
                      ? "bg-rose-50 text-rose-700"
                      : "bg-emerald-50 text-emerald-800"
                  }`}
                >
                  {saveError || message}
                </p>
              )}

              <p className="pb-1 text-center text-[9px] leading-relaxed text-slate-400">
                Prototype: pet progress is saved on this device, and ad rewards are
                simulated. A real ad provider and account sync can be connected later.
              </p>
            </>
          )}
        </>
      )}

      {activeView === "store" &&
        (!isLoggedIn ? (
          loginPrompt
        ) : isLoading ? (
          <div className="rounded-2xl bg-white p-4 text-center text-xs text-slate-500">
            Loading your collection…
          </div>
        ) : (
          <PetStore
            progress={progress}
            isLoading={isLoading}
            onPurchase={onPurchaseStoreItem}
            onEquip={onEquipStoreItem}
          />
        ))}
    </div>
  );
}
