"use client";

import { useEffect, useRef, useState } from "react";
import type {
  PointerEvent as ReactPointerEvent,
  RefObject,
  TouchEvent as ReactTouchEvent,
} from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bone,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Gamepad2,
  Paintbrush,
  PawPrint,
  Play,
  Recycle,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import PetStore from "@/components/PetStore";
import {
  PET_COLORS,
  PET_FOOD_ITEMS,
  PET_STORE_ITEMS,
} from "@/lib/pet-game";
import type {
  PetColor,
  PetCondition,
  PetFoodId,
  PetFoodPackId,
  PetGameProgress,
  PetStoreCategory,
} from "@/lib/types";

type PetRoom = "dress" | "home" | "play";
type GameScreen = "rooms" | "store" | "decorate";
type StoreCategoryFilter = PetStoreCategory | "food" | "all";
type PetCurrency = "recyclingPoints" | "adCredits" | "food";

const ROOMS: { id: PetRoom; label: string }[] = [
  { id: "dress", label: "Dress room" },
  { id: "home", label: "Main room" },
  { id: "play", label: "Play room" },
];

interface PetGameProps {
  name: string;
  isLoggedIn: boolean;
  isLoading: boolean;
  progress: PetGameProgress;
  saveError: string | null;
  onExitGame: () => void;
  onFeed: (foodId: PetFoodId) => boolean;
  onPlay: () => boolean;
  onEarnAdCredit: () => boolean;
  onPurchasePetFood: (foodId: PetFoodId) => boolean;
  onPurchasePetFoodPack: (packId: PetFoodPackId) => boolean;
  onPurchaseStoreItem: (itemId: string) => boolean;
  onEquipStoreItem: (itemId: string) => boolean;
  onSetPetColor: (color: PetColor) => boolean;
}

interface PetRoomSceneProps {
  name: string;
  room: PetRoom;
  progress: PetGameProgress;
  petCondition: PetCondition;
  petIsUsingChair: boolean;
  petReaction: string;
  petMouthRef?: RefObject<HTMLDivElement | null>;
  onPetPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPetPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPetPointerUp: () => void;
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

function PetRoomScene({
  name,
  room,
  progress,
  petCondition,
  petIsUsingChair,
  petReaction,
  petMouthRef,
  onPetPointerDown,
  onPetPointerMove,
  onPetPointerUp,
}: PetRoomSceneProps) {
  const color =
    PET_COLORS.find((option) => option.id === progress.petColor) ?? PET_COLORS[0];
  const wallpaper = PET_STORE_ITEMS.find(
    (item) => item.id === progress.equippedWallpaperId
  );
  const furniture =
    room === "home"
      ? PET_STORE_ITEMS.find(
          (item) => item.id === progress.equippedFurnitureId
        )
      : undefined;
  const accessory = PET_STORE_ITEMS.find(
    (item) => item.id === progress.equippedAccessoryId
  );
  const toy =
    room === "play"
      ? PET_STORE_ITEMS.find((item) => item.id === progress.equippedToyId)
      : undefined;
  const wallColor =
    room === "home"
      ? wallpaper?.wallpaperColor ?? "#e9f1dd"
      : room === "dress"
        ? "#f5e6db"
        : "#dceaf5";
  const floorColor =
    room === "play"
      ? "#bd9b72"
      : room === "dress"
        ? "#c8a47f"
        : "#c99b6f";

  return (
    <div
      className="relative min-h-0 flex-1 overflow-hidden"
      style={{
        backgroundColor: floorColor,
        backgroundImage: `linear-gradient(to bottom, ${wallColor} 0%, ${wallColor} 72%, transparent 72%), repeating-linear-gradient(90deg, transparent 0 74px, rgba(89, 57, 34, 0.12) 75px 77px), linear-gradient(to bottom, ${floorColor}, #a97951)`,
      }}
      aria-label={`${name}'s ${room === "home" ? "main" : room} room`}
    >
      <div className="absolute inset-x-0 top-[72%] z-[1] h-1 bg-[#9a6b45]/30" />
      <div className="absolute left-7 top-12 h-24 w-20 overflow-hidden rounded-t-full border-[5px] border-white/75 bg-sky-200/70 shadow-sm">
        <div className="absolute inset-y-0 left-1/2 w-1 bg-white/80" />
        <div className="absolute inset-x-0 top-1/2 h-1 bg-white/80" />
      </div>
      {room === "dress" && (
        <div className="absolute right-6 top-10 h-40 w-20 rounded-[50%] border-[5px] border-amber-100/90 bg-white/25 shadow-sm" />
      )}
      {room === "play" && (
        <span className="absolute right-8 top-20 text-3xl" aria-hidden="true">
          ✦
        </span>
      )}
      <div className="absolute bottom-0 left-0 right-0 h-[28%] opacity-30 [background-image:repeating-linear-gradient(0deg,transparent_0_26px,rgba(74,45,24,0.28)_27px_29px)]" />
      {furniture && (
        <span
          className="absolute bottom-[12%] left-1/2 z-[2] -translate-x-1/2 text-6xl drop-shadow-sm"
          title={furniture.name}
          aria-label={furniture.name}
        >
          {furniture.icon}
        </span>
      )}
      {petIsUsingChair && furniture?.petUse === "chair" && (
        <span className="absolute right-5 top-6 z-20 text-xs text-[#143b2f]/70">
          {name} is resting
        </span>
      )}
      <div className="absolute inset-0 flex items-center justify-center pb-8">
        <div
          role="img"
          aria-label={`${name}, your virtual pet. Rub gently at a steady pace to pet.`}
          onPointerDown={onPetPointerDown}
          onPointerMove={onPetPointerMove}
          onPointerUp={onPetPointerUp}
          onPointerCancel={onPetPointerUp}
          className={`relative z-10 flex h-40 w-40 touch-none select-none items-center justify-center rounded-full shadow-[0_14px_40px_rgba(0,0,0,0.18)] transition-transform ${
            petIsUsingChair && furniture?.petUse === "chair"
              ? "translate-y-3 scale-95"
              : ""
          }`}
          style={{ backgroundImage: color.gradient }}
        >
          {accessory && (
            <span className="absolute -top-5 z-20 text-3xl" aria-hidden="true">
              {accessory.icon}
            </span>
          )}
          {petCondition !== "healthy" && (
            <span
              className="absolute -top-12 z-20 text-3xl"
              aria-label={petCondition === "sick" ? "Pet is sick" : "Pet is starving"}
              title={petCondition === "sick" ? "Feeling sick" : "Very hungry"}
            >
              {petCondition === "sick" ? "🤒" : "🥺"}
            </span>
          )}
          <span className="absolute left-8 top-[3.55rem] h-3 w-2.5 rounded-full bg-[#143b2f]" />
          <span className="absolute right-8 top-[3.55rem] h-3 w-2.5 rounded-full bg-[#143b2f]" />
          <span
            className="absolute left-[2.6rem] top-[4.9rem] h-2 w-3 rounded-full"
            style={{ backgroundColor: color.blush }}
          />
          <span
            className="absolute right-[2.6rem] top-[4.9rem] h-2 w-3 rounded-full"
            style={{ backgroundColor: color.blush }}
          />
          <span
            ref={petMouthRef}
            className="absolute top-[4.75rem] flex h-8 w-12 items-center justify-center"
            aria-label="Pet's mouth; drop food here"
          >
            <span className="absolute top-0 h-2 w-2 rotate-45 rounded-sm bg-rose-400" />
            <span className="absolute top-1.5 h-3 w-5 rounded-b-full border-b-[2.5px] border-[#143b2f]" />
          </span>
          <PawPrint className="absolute bottom-3 right-4 h-5 w-5 rotate-12 text-[#143b2f]/25" />
          {toy && (
            <span className="absolute -bottom-12 right-[-3.5rem] text-4xl drop-shadow-sm">
              {toy.icon}
            </span>
          )}
          {petReaction && (
            <span
              className="pointer-events-none absolute -top-10 z-30 animate-bounce text-3xl"
              aria-hidden="true"
            >
              {petReaction}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PetGame({
  name,
  isLoggedIn,
  isLoading,
  progress,
  saveError,
  onExitGame,
  onFeed,
  onPlay,
  onEarnAdCredit,
  onPurchasePetFood,
  onPurchasePetFoodPack,
  onPurchaseStoreItem,
  onEquipStoreItem,
  onSetPetColor,
}: PetGameProps) {
  const [room, setRoom] = useState<PetRoom>("home");
  const [screen, setScreen] = useState<GameScreen>("rooms");
  const [customizeMode, setCustomizeMode] = useState<
    "pet" | "accessories" | null
  >(null);
  const [storeCategory, setStoreCategory] =
    useState<StoreCategoryFilter>("all");
  const [currencyInfo, setCurrencyInfo] = useState<PetCurrency | null>(null);
  const [selectedFoodId, setSelectedFoodId] = useState<PetFoodId | null>(null);
  const [dragFoodId, setDragFoodId] = useState<PetFoodId | null>(null);
  const [dragPosition, setDragPosition] = useState<{ x: number; y: number } | null>(
    null
  );
  const [petReaction, setPetReaction] = useState("");
  const [isPetting, setIsPetting] = useState(false);
  const [petIsUsingChair, setPetIsUsingChair] = useState(false);
  const [message, setMessage] = useState("");
  const reactionTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartX = useRef<number | null>(null);
  const gameFrameRef = useRef<HTMLDivElement | null>(null);
  const petMouthRef = useRef<HTMLDivElement | null>(null);
  const lastPetPoint = useRef<{ x: number; y: number; time: number } | null>(
    null
  );
  const lastPetRewardAt = useRef(0);
  const lastHeartAt = useRef(0);
  const fedToday = progress.lastFedDate === getLocalDateKey();
  const visibleStreak = isStreakActive(progress.lastFedDate)
    ? progress.streakDays
    : 0;
  const roomIndex = ROOMS.findIndex((item) => item.id === room);
  const equippedFurniture = PET_STORE_ITEMS.find(
    (item) => item.id === progress.equippedFurnitureId
  );
  const equippedToy = PET_STORE_ITEMS.find(
    (item) => item.id === progress.equippedToyId
  );
  const ownedAccessories = PET_STORE_ITEMS.filter(
    (item) =>
      item.category === "accessory" &&
      progress.ownedStoreItemIds.includes(item.id)
  );
  const ownedFurniture = PET_STORE_ITEMS.filter(
    (item) =>
      item.category === "furniture" &&
      progress.ownedStoreItemIds.includes(item.id)
  );
  const ownedWallpapers = PET_STORE_ITEMS.filter(
    (item) =>
      item.category === "wallpaper" &&
      progress.ownedStoreItemIds.includes(item.id)
  );
  const foodInTray = PET_FOOD_ITEMS.filter(
    (food) => progress.foodInventory[food.id] > 0
  );

  useEffect(
    () => () => {
      if (reactionTimeout.current) clearTimeout(reactionTimeout.current);
    },
    []
  );

  useEffect(() => {
    if (
      screen !== "rooms" ||
      room !== "home" ||
      equippedFurniture?.petUse !== "chair"
    ) {
      return;
    }

    let sittingTimeout: ReturnType<typeof setTimeout> | null = null;
    const chairInterval = setInterval(() => {
      setPetIsUsingChair(true);
      sittingTimeout = setTimeout(() => setPetIsUsingChair(false), 4000);
    }, 12_000);

    return () => {
      clearInterval(chairInterval);
      if (sittingTimeout) clearTimeout(sittingTimeout);
    };
  }, [screen, room, equippedFurniture?.id, equippedFurniture?.petUse]);

  const openStore = (category: StoreCategoryFilter = "all") => {
    setStoreCategory(category);
    setScreen("store");
    setMessage("");
    setCurrencyInfo(null);
  };

  const showReaction = (reaction: string) => {
    setPetReaction(reaction);
    if (reactionTimeout.current) clearTimeout(reactionTimeout.current);
    reactionTimeout.current = setTimeout(() => setPetReaction(""), 850);
  };

  const changeRoom = (direction: -1 | 1) => {
    const nextRoom = ROOMS[roomIndex + direction];
    if (nextRoom) {
      setRoom(nextRoom.id);
      setCurrencyInfo(null);
      setMessage("");
    }
  };

  const handleTouchStart = (event: ReactTouchEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("[data-food-tray]")) return;
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: ReactTouchEvent<HTMLDivElement>) => {
    const startX = touchStartX.current;
    const endX = event.changedTouches[0]?.clientX;
    touchStartX.current = null;
    if (startX === null || endX === undefined) return;

    const movement = endX - startX;
    if (movement < -55) changeRoom(-1);
    if (movement > 55) changeRoom(1);
  };

  const handlePetPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (dragFoodId || !isLoggedIn || isLoading) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    lastPetPoint.current = {
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
    };
    setIsPetting(true);
  };

  const handlePetPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const previous = lastPetPoint.current;
    const now = event.timeStamp;
    if (!isPetting || !previous) return;

    const elapsed = Math.max(1, now - previous.time);
    const distance = Math.hypot(
      event.clientX - previous.x,
      event.clientY - previous.y
    );
    const speed = (distance / elapsed) * 1000;
    lastPetPoint.current = { x: event.clientX, y: event.clientY, time: now };

    if (speed < 35 || speed > 1100 || now - lastHeartAt.current < 180) return;
    lastHeartAt.current = now;
    showReaction("💗");
    if (now - lastPetRewardAt.current >= 1200) {
      if (onPlay()) lastPetRewardAt.current = now;
    }
  };

  const handlePetPointerUp = () => {
    lastPetPoint.current = null;
    setIsPetting(false);
  };

  const handleFoodPointerDown = (
    foodId: PetFoodId,
    event: ReactPointerEvent<HTMLButtonElement>
  ) => {
    if (
      isLoading ||
      fedToday ||
      progress.foodInventory[foodId] < 1 ||
      !isLoggedIn
    ) {
      return;
    }
    setSelectedFoodId(foodId);
    setDragFoodId(foodId);
    updateDragPosition(event);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const updateDragPosition = (event: ReactPointerEvent<HTMLElement>) => {
    const frame = gameFrameRef.current?.getBoundingClientRect();
    if (!frame) return;
    setDragPosition({
      x: event.clientX - frame.left,
      y: event.clientY - frame.top,
    });
  };

  const handleScenePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!dragFoodId) return;
    updateDragPosition(event);
  };

  const cancelFoodDrag = () => {
    setDragFoodId(null);
    setDragPosition(null);
  };

  const handleScenePointerUp = (
    event: ReactPointerEvent<HTMLElement>
  ) => {
    if (!dragFoodId) {
      setDragPosition(null);
      return;
    }
    const mouth = petMouthRef.current?.getBoundingClientRect();
    const droppedOnMouth =
      mouth &&
      event.clientX >= mouth.left &&
      event.clientX <= mouth.right &&
      event.clientY >= mouth.top &&
      event.clientY <= mouth.bottom;

    if (droppedOnMouth && onFeed(dragFoodId)) {
      showReaction("😋");
      setMessage(`Fed ${name}. ${visibleStreak + 1}-day streak`);
    } else if (droppedOnMouth && fedToday) {
      setMessage(`${name} has had enough for today.`);
    }
    setDragFoodId(null);
    setDragPosition(null);
  };

  const loginPrompt = (
    <div className="absolute inset-x-5 bottom-20 z-30 rounded-2xl bg-white/85 p-4 text-center shadow-sm backdrop-blur">
      <p className="text-xs font-bold text-[#143b2f]">
        Log in to care for {name} and save your streak.
      </p>
      <Link
        href="/"
        className="mt-2 inline-flex rounded-full bg-[#143b2f] px-4 py-2 text-[10px] font-bold text-white"
      >
        Log in
      </Link>
    </div>
  );

  const renderFoodTray = () => (
    <div className="relative z-20 shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div
        data-food-tray
        className="flex items-end gap-3 overflow-x-auto px-4 pb-1 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ touchAction: "pan-x" }}
      >
        {foodInTray.length > 0 ? (
          foodInTray.map((food) => (
            <button
              key={food.id}
              type="button"
              disabled={!isLoggedIn || isLoading || fedToday}
              onPointerDown={(event) => handleFoodPointerDown(food.id, event)}
              onPointerCancel={cancelFoodDrag}
              onClick={() => setSelectedFoodId(food.id)}
              className={`relative flex min-w-14 flex-col items-center gap-0.5 rounded-xl px-2 py-1 text-slate-700 transition ${
                selectedFoodId === food.id
                  ? "bg-white/55"
                  : "bg-transparent"
              } ${
                dragFoodId === food.id
                  ? "scale-90 cursor-grabbing opacity-25"
                  : "cursor-grab"
              } disabled:opacity-50`}
              aria-label={`Drag ${food.name} to ${name}; ${progress.foodInventory[food.id]} servings`}
            >
              <span className="text-3xl" aria-hidden="true">
                {food.icon}
              </span>
              <span className="text-[9px] font-bold">
                {progress.foodInventory[food.id]}
              </span>
            </button>
          ))
        ) : (
          <p className="px-1 py-3 text-[10px] text-[#143b2f]/65">
            No food yet
          </p>
        )}
        <button
          type="button"
          onClick={() => openStore("food")}
          className="flex min-w-14 flex-col items-center gap-1 px-2 py-1 text-[9px] font-bold text-[#143b2f]/75"
        >
          <ShoppingBag className="h-5 w-5" />
          Shop
        </button>
      </div>
      <div className="flex items-center justify-between px-5 pt-1 text-[9px] text-[#143b2f]/60">
        <span>
          {fedToday
            ? "Fed for today"
            : dragFoodId
              ? `Drop ${PET_FOOD_ITEMS.find((food) => food.id === dragFoodId)?.name} at ${name}'s mouth`
              : isPetting
                ? "Keep a gentle, steady rub"
                : "Drag food to feed · rub Mochi to pet"}
        </span>
        <span className="inline-flex items-center gap-1">
          <Flame className="h-3 w-3 text-orange-600" />
          {visibleStreak}
        </span>
      </div>
    </div>
  );

  const renderDressRoom = () => (
    <div className="relative flex h-full flex-col">
      <PetRoomScene
        name={name}
        room="dress"
        progress={progress}
        petCondition={progress.petCondition}
        petIsUsingChair={false}
        petReaction={petReaction}
        onPetPointerDown={handlePetPointerDown}
        onPetPointerMove={handlePetPointerMove}
        onPetPointerUp={handlePetPointerUp}
      />
      <div className="relative z-20 shrink-0 bg-gradient-to-t from-[#f5e6db]/95 to-transparent px-3 pb-4 pt-8">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setCustomizeMode("pet")}
            className="rounded-full bg-white/75 px-2 py-2.5 text-[10px] font-bold text-[#143b2f]"
          >
            Customize pet
          </button>
          <button
            type="button"
            onClick={() => setCustomizeMode("accessories")}
            className="rounded-full bg-white/75 px-2 py-2.5 text-[10px] font-bold text-[#143b2f]"
          >
            Customize accessories
          </button>
        </div>
      </div>
      {customizeMode && (
        <section className="absolute bottom-20 left-3 right-3 z-30 max-h-[52%] overflow-y-auto rounded-2xl bg-[#fffaf4]/95 p-3 text-[#143b2f] shadow-xl backdrop-blur">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-extrabold">
              {customizeMode === "pet"
                ? "Customize pet"
                : "Customize accessories"}
            </h2>
            <button
              type="button"
              onClick={() => setCustomizeMode(null)}
              aria-label="Close customization"
              className="p-1 text-[#143b2f]/70"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {customizeMode === "pet" ? (
            <div className="mt-3 space-y-3">
              <section>
                <h3 className="text-[10px] font-bold">Pet color</h3>
                <div className="mt-2 flex gap-3">
                  {PET_COLORS.map((color) => (
                    <button
                      key={color.id}
                      type="button"
                      disabled={!isLoggedIn || isLoading}
                      aria-label={color.label}
                      aria-pressed={progress.petColor === color.id}
                      onClick={() => onSetPetColor(color.id)}
                      className={`h-8 w-8 rounded-full border-2 ${
                        progress.petColor === color.id
                          ? "border-white ring-2 ring-[#143b2f]/50"
                          : "border-white/60"
                      }`}
                      style={{ backgroundImage: color.gradient }}
                    />
                  ))}
                </div>
              </section>
              <div className="grid grid-cols-3 gap-3 border-t border-[#143b2f]/10 pt-2">
                {["Ears", "Size", "Pattern"].map((label) => (
                  <section key={label}>
                    <h3 className="text-[10px] font-bold">{label}</h3>
                    <p className="mt-1 text-[9px] text-slate-500">
                      Coming soon
                    </p>
                  </section>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[10px] font-bold">Owned accessories</h3>
                <button
                  type="button"
                  onClick={() => openStore("accessory")}
                  className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-800"
                >
                  <ShoppingBag className="h-3 w-3" />
                  Shop
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-3">
                {ownedAccessories.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    disabled={
                      !isLoggedIn ||
                      isLoading ||
                      progress.equippedAccessoryId === item.id
                    }
                    onClick={() => onEquipStoreItem(item.id)}
                    aria-label={`Wear ${item.name}`}
                    className="flex flex-col items-center text-[9px] disabled:opacity-50"
                  >
                    <span className="text-2xl">{item.icon}</span>
                    {item.name}
                  </button>
                ))}
                {ownedAccessories.length === 0 && (
                  <p className="text-[9px] text-slate-500">
                    No accessories yet.
                  </p>
                )}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );

  const renderHomeRoom = () => (
    <div className="relative flex h-full flex-col">
      <PetRoomScene
        name={name}
        room="home"
        progress={progress}
        petCondition={progress.petCondition}
        petIsUsingChair={petIsUsingChair}
        petReaction={petReaction}
        petMouthRef={petMouthRef}
        onPetPointerDown={handlePetPointerDown}
        onPetPointerMove={handlePetPointerMove}
        onPetPointerUp={handlePetPointerUp}
      />
      <button
        type="button"
        onClick={() => setScreen("decorate")}
        className="absolute bottom-24 left-4 z-20 rounded-full bg-white/45 p-2 text-[#143b2f]/80"
        aria-label="Decorate room"
      >
        <Paintbrush className="h-4 w-4" />
      </button>
      {renderFoodTray()}
    </div>
  );

  const renderPlayRoom = () => (
    <div className="relative flex h-full flex-col">
      <PetRoomScene
        name={name}
        room="play"
        progress={progress}
        petCondition={progress.petCondition}
        petIsUsingChair={false}
        petReaction={petReaction}
        onPetPointerDown={handlePetPointerDown}
        onPetPointerMove={handlePetPointerMove}
        onPetPointerUp={handlePetPointerUp}
      />
      <div className="absolute bottom-8 left-0 right-0 z-20 flex justify-center">
        {equippedToy ? (
          <button
            type="button"
            disabled={!isLoggedIn || isLoading}
            onClick={() => {
              if (onPlay()) showReaction("💖");
            }}
            className="inline-flex items-center gap-2 text-sm font-bold text-[#143b2f] disabled:opacity-50"
          >
            <Play className="h-4 w-4 fill-current" />
            Play with {equippedToy.name}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => openStore("toy")}
            className="inline-flex items-center gap-2 text-sm font-bold text-[#143b2f]"
          >
            <Gamepad2 className="h-4 w-4" />
            Find a toy
          </button>
        )}
      </div>
    </div>
  );

  const renderRoom = (roomId: PetRoom) => {
    if (roomId === "dress") return renderDressRoom();
    if (roomId === "play") return renderPlayRoom();
    return renderHomeRoom();
  };

  const renderRooms = () => (
    <div
      className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
      onPointerMove={handleScenePointerMove}
      onPointerUp={handleScenePointerUp}
      onPointerCancel={cancelFoodDrag}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <div
          className="flex h-full w-[300%] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translateX(-${roomIndex * (100 / 3)}%)` }}
        >
          {ROOMS.map((roomOption) => (
            <section key={roomOption.id} className="h-full w-1/3 shrink-0">
              {renderRoom(roomOption.id)}
            </section>
          ))}
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-1/2 z-30 flex -translate-y-1/2 justify-between px-1">
        <button
          type="button"
          aria-label="Previous room"
          disabled={roomIndex === 0}
          onClick={() => changeRoom(-1)}
          className="pointer-events-auto rounded-full p-2 text-[#143b2f]/45 disabled:invisible"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
        <button
          type="button"
          aria-label="Next room"
          disabled={roomIndex === ROOMS.length - 1}
          onClick={() => changeRoom(1)}
          className="pointer-events-auto rounded-full p-2 text-[#143b2f]/45 disabled:invisible"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>
      <div className="pointer-events-none absolute bottom-28 left-0 right-0 z-30 flex justify-center gap-1.5">
        {ROOMS.map((roomOption, index) => (
          <button
            key={roomOption.id}
            type="button"
            aria-label={`Go to ${roomOption.label}`}
            aria-current={roomIndex === index}
            onClick={() => setRoom(roomOption.id)}
            className={`pointer-events-auto h-1.5 rounded-full transition-all ${
              roomIndex === index ? "w-5 bg-[#143b2f]/70" : "w-1.5 bg-[#143b2f]/25"
            }`}
          />
        ))}
      </div>
    </div>
  );

  const renderDecorateRoom = () => {
    const sections = [
      { title: "Furniture", items: ownedFurniture, category: "furniture" as const },
      { title: "Wallpapers", items: ownedWallpapers, category: "wallpaper" as const },
    ];

    return (
      <div className="mx-auto w-full max-w-sm space-y-5 px-4 py-5">
        <div className="text-center text-3xl">🏠</div>
        {sections.map((section) => (
          <section key={section.category}>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-xs font-bold text-[#143b2f]">{section.title}</h2>
              <button
                type="button"
                onClick={() => openStore(section.category)}
                className="text-[10px] font-bold text-emerald-800"
              >
                Shop
              </button>
            </div>
            <div className="flex gap-3 overflow-x-auto">
              {section.items.map((item) => {
                const equipped =
                  section.category === "furniture"
                    ? progress.equippedFurnitureId === item.id
                    : progress.equippedWallpaperId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!isLoggedIn || isLoading || equipped}
                    onClick={() => onEquipStoreItem(item.id)}
                    className="flex min-w-16 flex-col items-center gap-1 text-[9px] text-[#143b2f] disabled:opacity-50"
                  >
                    <span className="text-2xl">{item.icon}</span>
                    <span>{equipped ? <Check className="h-3 w-3" /> : item.name}</span>
                  </button>
                );
              })}
              {section.items.length === 0 && (
                <p className="text-[10px] text-slate-500">Nothing here yet</p>
              )}
            </div>
          </section>
        ))}
        {message && (
          <p role="status" className="text-center text-[10px] text-emerald-800">
            {message}
          </p>
        )}
      </div>
    );
  };

  const currencyDescription =
    currencyInfo === "recyclingPoints"
      ? "Bottle points · Earn from accepted bottle deposits. Trade them for food and room items."
      : currencyInfo === "adCredits"
        ? "Ad credits · Watch an ad preview to earn credits, then trade them for food or eligible items."
        : currencyInfo === "food"
          ? "Pet food · Earn by exchanging points or ad credits, or use a prototype peso pack."
          : "";

  return (
    <div className="fixed inset-0 z-[60] flex justify-center overflow-hidden bg-[#101915] text-slate-800">
      <div
        ref={gameFrameRef}
        className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#f3eadc] shadow-2xl"
        style={{ width: "min(100vw, 430px, calc(100dvh * 0.5625))" }}
      >
        <header
          className={`z-40 flex shrink-0 items-start justify-between px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] text-[#143b2f] ${
            screen === "rooms"
              ? "absolute inset-x-0 top-0"
              : "relative border-b border-[#143b2f]/10 bg-[#f3eadc]/95 shadow-sm backdrop-blur"
          }`}
        >
          <button
            type="button"
            onClick={screen === "rooms" ? onExitGame : () => setScreen("rooms")}
            aria-label={screen === "rooms" ? "Back to PetCycle home" : "Back to pet rooms"}
            className="inline-flex items-center gap-1 rounded-full py-2 pr-2 text-[#143b2f]/70"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="text-[10px] font-bold">
              {screen === "rooms" ? "Home" : "Rooms"}
            </span>
          </button>
          <div className="relative flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() =>
                setCurrencyInfo(
                  currencyInfo === "recyclingPoints" ? null : "recyclingPoints"
                )
              }
              aria-label={`Bottle points: ${progress.recyclingPoints}`}
              className="inline-flex items-center gap-1 text-xs font-bold"
            >
              <Recycle className="h-4 w-4 text-emerald-700" />
              {progress.recyclingPoints}
            </button>
            <button
              type="button"
              onClick={() =>
                setCurrencyInfo(currencyInfo === "adCredits" ? null : "adCredits")
              }
              aria-label={`Ad credits: ${progress.adCredits}`}
              className="inline-flex items-center gap-1 text-xs font-bold"
            >
              <Sparkles className="h-4 w-4 text-violet-700" />
              {progress.adCredits}
            </button>
            <button
              type="button"
              onClick={() => setCurrencyInfo(currencyInfo === "food" ? null : "food")}
              aria-label={`Pet food: ${progress.foodServings}`}
              className="inline-flex items-center gap-1 text-xs font-bold"
            >
              <Bone className="h-4 w-4 text-orange-700" />
              {progress.foodServings}
            </button>
            <button
              type="button"
              onClick={() => openStore()}
              aria-label="Open currency and item shop"
              className="ml-1 p-1 text-[#143b2f]/75"
            >
              <ShoppingBag className="h-5 w-5" />
            </button>
            {currencyInfo && (
              <div
                role="status"
                className="absolute right-0 top-9 z-50 w-56 rounded-xl bg-[#143b2f]/95 p-3 text-[10px] leading-relaxed text-white shadow-lg"
              >
                {currencyDescription}
                <button
                  type="button"
                  onClick={() => openStore(currencyInfo === "food" ? "food" : "all")}
                  className="ml-1 font-bold underline"
                >
                  Open shop
                </button>
              </div>
            )}
          </div>
        </header>

        {screen === "rooms" ? (
          renderRooms()
        ) : (
          <main className="min-h-0 flex-1 overflow-y-auto bg-[#f3eadc] px-4 pb-4 pt-3">
            <div className="mx-auto w-full max-w-sm">
              {screen === "store" && (
                <PetStore
                  key={storeCategory}
                  progress={progress}
                  isLoading={isLoading || !isLoggedIn}
                  initialCategory={storeCategory}
                  onPurchase={onPurchaseStoreItem}
                  onEquip={onEquipStoreItem}
                  onPurchaseFood={onPurchasePetFood}
                  onPurchaseFoodPack={onPurchasePetFoodPack}
                  onEarnAdCredit={onEarnAdCredit}
                />
              )}
              {screen === "decorate" && renderDecorateRoom()}
              {saveError && (
                <p role="alert" className="mt-3 text-center text-[10px] text-rose-700">
                  {saveError}
                </p>
              )}
              {!isLoggedIn && (
                <div className="mt-4 text-center">
                  <Link href="/" className="text-xs font-bold text-emerald-900">
                    Log in to save changes
                  </Link>
                </div>
              )}
            </div>
          </main>
        )}

        {isLoggedIn && !isLoading && screen === "rooms" && message && (
          <div
            role="status"
            className="pointer-events-none absolute bottom-24 left-1/2 z-40 -translate-x-1/2 rounded-full bg-[#143b2f]/80 px-3 py-1.5 text-center text-[10px] text-white"
          >
            {message}
          </div>
        )}
        {screen === "rooms" && isLoading && (
          <div className="absolute inset-0 z-50 grid place-items-center bg-white/60 text-xs text-slate-600">
            Loading your pet…
          </div>
        )}
        {screen === "rooms" && !isLoggedIn && loginPrompt}
        {screen === "rooms" && saveError && (
          <div role="alert" className="absolute bottom-24 left-4 right-4 z-40 text-center text-[10px] text-rose-800">
            {saveError}
          </div>
        )}
        {isPetting && (
          <span className="sr-only" aria-live="polite">
            Rub gently and steadily to make {name} happy.
          </span>
        )}
        {dragFoodId && dragPosition && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute z-[100] flex h-12 w-12 -translate-x-1/2 -translate-y-[115%] items-center justify-center rounded-full bg-white/90 text-3xl shadow-xl ring-1 ring-emerald-900/10"
            style={{ left: dragPosition.x, top: dragPosition.y }}
          >
            {PET_FOOD_ITEMS.find((food) => food.id === dragFoodId)?.icon}
          </div>
        )}
      </div>
    </div>
  );
}
