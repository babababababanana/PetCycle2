"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  PointerEvent as ReactPointerEvent,
  RefObject,
  WheelEvent as ReactWheelEvent,
} from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bone,
  Flame,
  Gamepad2,
  Paintbrush,
  PawPrint,
  Play,
  Recycle,
  ShoppingBag,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import PetStore from "@/components/dashboard/Pet Character/PetStore";
import PetCharacter from "@/components/dashboard/Pet Character/PetCharacter";
import {
  PET_COLORS,
  PET_DAILY_MOOD_DECAY,
  PET_FOOD_ITEMS,
  PET_LOW_MOOD_THRESHOLD,
  PET_STORE_ITEMS,
} from "@/lib/pet-game";
import type {
  PetColor,
  PetCondition,
  PetFoodId,
  PetFoodPackId,
  PetGameProgress,
  PetStoreCategory,
  PetStoreItem,
  PetSpecies,
  RoomFurnitureSpot,
} from "@/lib/types";

type GameScreen = "rooms" | "store" | "decorate";
type StoreCategoryFilter = PetStoreCategory | "food" | "all";
type PetCurrency = "recyclingPoints" | "adCredits" | "petFoodCurrency";
type CurrencyDelta = { key: PetCurrency; label: string; amount: number };
type ItemDelta = { id: string; label: string; icon: string; amount: number };
type TransactionToast = {
  id: number;
  currencyChanges: CurrencyDelta[];
  itemChanges: ItemDelta[];
  isVisible: boolean;
  isLeaving: boolean;
};

const PET_CURRENCY_KEYS: PetCurrency[] = [
  "recyclingPoints",
  "adCredits",
  "petFoodCurrency",
];
const PET_CURRENCY_LABELS: Record<PetCurrency, string> = {
  recyclingPoints: "Bottle points",
  adCredits: "Ad credits",
  petFoodCurrency: "Pet food",
};
const MAX_TRANSACTION_TOASTS = 4;
const TRANSACTION_TOAST_SPACING = 48;

const ROOM_FURNITURE_SPOTS: {
  id: RoomFurnitureSpot;
  label: string;
  left: string;
}[] = [
  { id: "left", label: "Left side", left: "15%" },
  { id: "center", label: "Center", left: "50%" },
  { id: "right", label: "Right side", left: "85%" },
];

const LEVEL_MILESTONES = [10, 30, 50, 100] as const;

interface PetGameProps {
  name: string;
  species: PetSpecies;
  isLoggedIn: boolean;
  isLoading: boolean;
  progress: PetGameProgress;
  saveError: string | null;
  onExitGame: () => void;
  onFeed: (foodId: PetFoodId) => boolean;
  onPlay: () => boolean;
  onEarnAdCredit: () => boolean;
  onConvertToPetFood: (source: "recyclingPoints" | "adCredits", amount: number) => boolean;
  onPurchasePetFood: (foodId: PetFoodId) => boolean;
  onPurchasePetFoodPack: (packId: PetFoodPackId) => boolean;
  onPurchaseStoreItem: (itemId: string) => boolean;
  onEquipStoreItem: (itemId: string) => boolean;
  onPlaceFurniture: (itemId: string, spot: RoomFurnitureSpot) => boolean;
  onSetPetColor: (color: PetColor) => boolean;
  isCompanionFollowing: boolean;
  onEnableCompanion: () => void;
  onDisableCompanion: () => void;
}

interface PetRoomSceneProps {
  name: string;
  species: PetSpecies;
  progress: PetGameProgress;
  furniturePlacements: {
    item: PetStoreItem;
    spot: RoomFurnitureSpot;
  }[];
  petDestinationX: number | null;
  petCondition: PetCondition;
  petIsUsingChair: boolean;
  isPetting: boolean;
  petReaction: string;
  onActionMessage: (message: string) => void;
  petMouthRef: RefObject<HTMLDivElement | null>;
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
  species,
  progress,
  furniturePlacements,
  petDestinationX,
  petCondition,
  petIsUsingChair,
  isPetting,
  petReaction,
  onActionMessage,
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
  const accessory = PET_STORE_ITEMS.find(
    (item) => item.id === progress.equippedAccessoryId
  );
  const wallColor = wallpaper?.wallpaperColor ?? "#e9f1dd";
  const floorColor = "#c99b6f";

  return (
    <div
      className="relative min-h-0 flex-1 overflow-hidden"
      style={{
        backgroundColor: floorColor,
        backgroundImage: `linear-gradient(to bottom, ${wallColor} 0%, ${wallColor} 65%, transparent 65%), repeating-linear-gradient(90deg, transparent 0 74px, rgba(89, 57, 34, 0.12) 75px 77px), linear-gradient(to bottom, ${floorColor}, #a97951)`,
      }}
      aria-label={`${name}'s room`}
    >
      <div className="absolute inset-x-0 top-[65%] z-[1] h-1 bg-[#9a6b45]/30" />
      <div className="absolute left-1/2 top-20 h-28 w-24 -translate-x-1/2 overflow-hidden rounded-t-full border-[5px] border-white/75 bg-sky-200/70 shadow-sm sm:top-24 sm:h-32 sm:w-28">
        <div className="absolute inset-y-0 left-1/2 w-1 bg-white/80" />
        <div className="absolute inset-x-0 top-1/2 h-1 bg-white/80" />
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-[35%] opacity-30 [background-image:repeating-linear-gradient(0deg,transparent_0_26px,rgba(74,45,24,0.28)_27px_29px)]" />
      {furniturePlacements.map(({ item, spot }) => (
        <span
          key={item.id}
          className="absolute bottom-[8%] z-[2] -translate-x-1/2 text-5xl opacity-75 drop-shadow-sm sm:text-6xl"
          style={{
            left: ROOM_FURNITURE_SPOTS.find((option) => option.id === spot)?.left,
          }}
          title={item.name}
          aria-label={item.name}
        >
          {item.icon}
        </span>
      ))}
      {petIsUsingChair &&
        furniturePlacements.some(({ item }) => item.petUse === "chair") && (
          <span className="absolute bottom-[37%] left-1/2 z-20 -translate-x-1/2 rounded-full bg-white/75 px-2 py-1 text-[10px] font-medium text-[#143b2f]/75 shadow-sm">
            {name} is resting
          </span>
        )}
      <PetCharacter
        name={name}
        species={species}
        color={color}
        mood={progress.happiness}
        condition={petCondition}
        reaction={petReaction}
        destinationX={petDestinationX}
        isResting={
          petDestinationX === null &&
          petIsUsingChair &&
          furniturePlacements.some(({ item }) => item.petUse === "chair")
        }
        isBeingPetted={isPetting}
        accessoryIcon={accessory?.icon ?? null}
        mouthRef={petMouthRef}
        onActionMessage={onActionMessage}
        onPointerDown={onPetPointerDown}
        onPointerMove={onPetPointerMove}
        onPointerUp={onPetPointerUp}
      />
    </div>
  );
}

export default function PetGame({
  name,
  species,
  isLoggedIn,
  isLoading,
  progress,
  saveError,
  onExitGame,
  onFeed,
  onPlay,
  onEarnAdCredit,
  onConvertToPetFood,
  onPurchasePetFood,
  onPurchasePetFoodPack,
  onPurchaseStoreItem,
  onEquipStoreItem,
  onPlaceFurniture,
  onSetPetColor,
  isCompanionFollowing,
  onEnableCompanion,
  onDisableCompanion,
}: PetGameProps) {
  const [screen, setScreen] = useState<GameScreen>("rooms");
  const [customizeMode, setCustomizeMode] = useState<
    "pet" | "accessories" | null
  >(null);
  const [isPlayPanelOpen, setIsPlayPanelOpen] = useState(false);
  const [isAchievementsOpen, setIsAchievementsOpen] = useState(false);
  const [placementItemId, setPlacementItemId] = useState<string | null>(null);
  const [placementReturnScreen, setPlacementReturnScreen] =
    useState<GameScreen>("decorate");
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
  const [petDestination, setPetDestination] = useState<
    "wardrobe" | "outside" | null
  >(null);
  const [petActionMessage, setPetActionMessage] = useState(
    `${name} is exploring the room.`
  );
  const [transactionToasts, setTransactionToasts] = useState<
    TransactionToast[]
  >([]);
  const reactionTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const actionMessageTimeout = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const transactionToastSequence = useRef(0);
  const transactionToastsRef = useRef<TransactionToast[]>([]);
  const transactionToastTimers = useRef(
    new Map<number, ReturnType<typeof setTimeout>>()
  );
  const transactionToastFrames = useRef(new Map<number, number>());
  const gameFrameRef = useRef<HTMLDivElement | null>(null);
  const roomScrollerRef = useRef<HTMLDivElement | null>(null);
  const petMouthRef = useRef<HTMLDivElement | null>(null);
  const lastPetPoint = useRef<{ x: number; y: number; time: number } | null>(
    null
  );
  const lastPetRewardAt = useRef(0);
  const lastHeartAt = useRef(0);
  const previousMood = useRef(progress.happiness);
  const previousCurrencyBalances = useRef<Record<PetCurrency, number>>({
    recyclingPoints: progress.recyclingPoints,
    adCredits: progress.adCredits,
    petFoodCurrency: progress.petFoodCurrency,
  });
  const previousFoodInventory = useRef(progress.foodInventory);
  const previousOwnedStoreItems = useRef(progress.ownedStoreItemIds);
  const hasReadyCurrencySnapshot = useRef(false);
  const fedToday = progress.lastFedDate === getLocalDateKey();
  const visibleStreak = isStreakActive(progress.lastFedDate)
    ? progress.streakDays
    : 0;
  const furniturePlacements = Object.entries(progress.furniturePlacements)
    .map(([itemId, spot]) => ({
      item: PET_STORE_ITEMS.find(
        (storeItem) =>
          storeItem.id === itemId && storeItem.category === "furniture"
      ),
      spot,
    }))
    .filter(
      (
        placement
      ): placement is {
        item: PetStoreItem;
        spot: RoomFurnitureSpot;
      } => placement.item !== undefined
    );
  const hasPlacedChair = furniturePlacements.some(
    ({ item }) => item.petUse === "chair"
  );
  const placementItem = PET_STORE_ITEMS.find(
    (item) => item.id === placementItemId && item.category === "furniture"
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
  const moodIsLow = progress.happiness < PET_LOW_MOOD_THRESHOLD;
  const petDestinationX =
    petDestination === "wardrobe"
      ? 26
      : petDestination === "outside"
        ? 74
        : null;

  const announcePetAction = useCallback((action: string) => {
    setPetActionMessage(action);
    if (actionMessageTimeout.current) {
      clearTimeout(actionMessageTimeout.current);
    }
    actionMessageTimeout.current = setTimeout(
      () => setPetActionMessage(""),
      4200
    );
  }, []);

  const updateTransactionToasts = useCallback(
    (update: (toasts: TransactionToast[]) => TransactionToast[]) => {
      const nextToasts = update(transactionToastsRef.current);
      transactionToastsRef.current = nextToasts;
      setTransactionToasts(nextToasts);
    },
    []
  );

  const expireTransactionToast = useCallback(
    (toastId: number) => {
      const toast = transactionToastsRef.current.find(
        (item) => item.id === toastId
      );
      if (!toast) return;

      if (!toast.isLeaving) {
        updateTransactionToasts((toasts) =>
          toasts.map((item) =>
            item.id === toastId ? { ...item, isLeaving: true } : item
          )
        );
      }

      const existingTimer = transactionToastTimers.current.get(toastId);
      if (existingTimer) clearTimeout(existingTimer);
      transactionToastTimers.current.set(
        toastId,
        setTimeout(() => {
          transactionToastTimers.current.delete(toastId);
          updateTransactionToasts((toasts) =>
            toasts.filter((item) => item.id !== toastId)
          );
        }, 350)
      );
    },
    [updateTransactionToasts]
  );

  const addTransactionToast = useCallback(
    (currencyChanges: CurrencyDelta[], itemChanges: ItemDelta[]) => {
      const toastId = transactionToastSequence.current + 1;
      transactionToastSequence.current = toastId;
      const toast: TransactionToast = {
        id: toastId,
        currencyChanges,
        itemChanges,
        isVisible: false,
        isLeaving: false,
      };
      const alreadyLeaving = transactionToastsRef.current.filter(
        (item) => item.isLeaving
      );
      const activeToasts = transactionToastsRef.current.filter(
        (item) => !item.isLeaving
      );
      const stackedToasts = [toast, ...activeToasts];
      const overflowingToasts = stackedToasts.slice(MAX_TRANSACTION_TOASTS);
      const nextToasts = [
        ...stackedToasts.slice(0, MAX_TRANSACTION_TOASTS),
        ...overflowingToasts.map((item) => ({ ...item, isLeaving: true })),
        ...alreadyLeaving,
      ];
      updateTransactionToasts(() => nextToasts);
      overflowingToasts.forEach((item) => expireTransactionToast(item.id));

      const frame = requestAnimationFrame(() => {
        transactionToastFrames.current.delete(toastId);
        updateTransactionToasts((toasts) =>
          toasts.map((item) =>
            item.id === toastId && !item.isLeaving
              ? { ...item, isVisible: true }
              : item
          )
        );
      });
      transactionToastFrames.current.set(toastId, frame);
      transactionToastTimers.current.set(
        toastId,
        setTimeout(() => expireTransactionToast(toastId), 2400)
      );
    },
    [expireTransactionToast, updateTransactionToasts]
  );

  useEffect(() => {
    const currentBalances: Record<PetCurrency, number> = {
      recyclingPoints: progress.recyclingPoints,
      adCredits: progress.adCredits,
      petFoodCurrency: progress.petFoodCurrency,
    };

    if (isLoading) {
      previousCurrencyBalances.current = currentBalances;
      previousFoodInventory.current = progress.foodInventory;
      previousOwnedStoreItems.current = progress.ownedStoreItemIds;
      hasReadyCurrencySnapshot.current = false;
      return;
    }

    if (!hasReadyCurrencySnapshot.current) {
      previousCurrencyBalances.current = currentBalances;
      previousFoodInventory.current = progress.foodInventory;
      previousOwnedStoreItems.current = progress.ownedStoreItemIds;
      hasReadyCurrencySnapshot.current = true;
      return;
    }

    const changes = PET_CURRENCY_KEYS.flatMap((key) => {
      const amount =
        currentBalances[key] - previousCurrencyBalances.current[key];
      return amount === 0
        ? []
        : [{ key, label: PET_CURRENCY_LABELS[key], amount }];
    });
    const addedFood = PET_FOOD_ITEMS.flatMap((food) => {
      const amount =
        progress.foodInventory[food.id] -
        previousFoodInventory.current[food.id];
      return amount > 0
        ? [{ id: food.id, label: food.name, icon: food.icon, amount }]
        : [];
    });
    const addedStoreItems = progress.ownedStoreItemIds.flatMap((itemId) => {
      if (previousOwnedStoreItems.current.includes(itemId)) return [];
      const item = PET_STORE_ITEMS.find(
        (storeItem) => storeItem.id === itemId
      );
      return item
        ? [{ id: item.id, label: item.name, icon: item.icon, amount: 1 }]
        : [];
    });
    const addedItems = [...addedFood, ...addedStoreItems];

    previousCurrencyBalances.current = currentBalances;
    previousFoodInventory.current = progress.foodInventory;
    previousOwnedStoreItems.current = progress.ownedStoreItemIds;

    if (changes.length === 0 && addedItems.length === 0) return;

    addTransactionToast(changes, addedItems);
  }, [
    isLoading,
    addTransactionToast,
    progress.adCredits,
    progress.foodInventory,
    progress.ownedStoreItemIds,
    progress.petFoodCurrency,
    progress.recyclingPoints,
  ]);

  useEffect(
    () => () => {
      if (reactionTimeout.current) clearTimeout(reactionTimeout.current);
      if (actionMessageTimeout.current) {
        clearTimeout(actionMessageTimeout.current);
      }
      transactionToastTimers.current.forEach(clearTimeout);
      transactionToastFrames.current.forEach(cancelAnimationFrame);
      transactionToastTimers.current.clear();
      transactionToastFrames.current.clear();
    },
    []
  );

  useEffect(() => {
    if (
      previousMood.current >= PET_LOW_MOOD_THRESHOLD &&
      progress.happiness < PET_LOW_MOOD_THRESHOLD
    ) {
      announcePetAction(
        `${name} is feeling low. Comfort soup or Sunny stew can help.`
      );
    }
    previousMood.current = progress.happiness;
  }, [announcePetAction, name, progress.happiness]);

  useEffect(() => {
    if (
      screen !== "rooms" ||
      !hasPlacedChair ||
      petDestination !== null ||
      customizeMode !== null ||
      isPlayPanelOpen
    ) {
      return;
    }

    let sittingTimeout: ReturnType<typeof setTimeout> | null = null;
    const chairInterval = setInterval(() => {
      setPetIsUsingChair(true);
      announcePetAction(`${name} curls up for a little rest.`);
      sittingTimeout = setTimeout(() => setPetIsUsingChair(false), 4000);
    }, 12_000);

    return () => {
      clearInterval(chairInterval);
      if (sittingTimeout) clearTimeout(sittingTimeout);
    };
  }, [
    screen,
    name,
    announcePetAction,
    hasPlacedChair,
    petDestination,
    customizeMode,
    isPlayPanelOpen,
  ]);

  useEffect(() => {
    if (screen !== "rooms") return;
    const scroller = roomScrollerRef.current;
    if (!scroller) return;
    scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2;
  }, [screen]);

  const openStore = (category: StoreCategoryFilter = "all") => {
    setStoreCategory(category);
    setScreen("store");
    setPetIsUsingChair(false);
    setCurrencyInfo(null);
    setCustomizeMode(null);
    setIsPlayPanelOpen(false);
    setPetDestination(null);
    setIsAchievementsOpen(false);
    setPlacementItemId(null);
  };

  const beginFurniturePlacement = (itemId: string) => {
    setPlacementReturnScreen(screen);
    setPlacementItemId(itemId);
    setScreen("rooms");
    setPetIsUsingChair(false);
    setCustomizeMode(null);
    setIsPlayPanelOpen(false);
    setPetDestination(null);
    setIsAchievementsOpen(false);
  };

  const cancelFurniturePlacement = () => {
    setPlacementItemId(null);
    setScreen(placementReturnScreen);
  };

  const chooseFurnitureSpot = useCallback(
    (spot: RoomFurnitureSpot) => {
      if (!placementItem) return;

      if (onPlaceFurniture(placementItem.id, spot)) {
        announcePetAction(`${placementItem.name} placed in the room.`);
        setPlacementItemId(null);
        return;
      }

      announcePetAction("That spot is unavailable. Choose another place.");
    },
    [placementItem, onPlaceFurniture, announcePetAction]
  );

  const handleEquipStoreItem = (itemId: string) => {
    const item = PET_STORE_ITEMS.find((storeItem) => storeItem.id === itemId);
    if (item?.category === "furniture") {
      beginFurniturePlacement(itemId);
      return true;
    }

    return onEquipStoreItem(itemId);
  };

  const showReaction = (reaction: string) => {
    setPetReaction(reaction);
    if (reactionTimeout.current) clearTimeout(reactionTimeout.current);
    reactionTimeout.current = setTimeout(() => setPetReaction(""), 850);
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
      if (onPlay()) {
        lastPetRewardAt.current = now;
        announcePetAction(
          species === "cat"
            ? `${name} purrs happily while you pet them.`
            : `${name} wags their tail while you pet them.`
        );
      }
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
      (moodIsLow &&
        PET_FOOD_ITEMS.find((food) => food.id === foodId)?.effect !==
          "recovery") ||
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

  const handleRoomWheel = (event: ReactWheelEvent<HTMLDivElement>) => {
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    event.preventDefault();
    event.currentTarget.scrollBy({ left: event.deltaY, behavior: "smooth" });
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
      const food = PET_FOOD_ITEMS.find((item) => item.id === dragFoodId);
      announcePetAction(
        `${name} ate ${food?.name ?? "their food"}. ${visibleStreak + 1}-day feeding streak!`
      );
    } else if (droppedOnMouth && fedToday) {
      announcePetAction(`${name} has had enough food for today.`);
    } else if (
      droppedOnMouth &&
      moodIsLow &&
      PET_FOOD_ITEMS.find((food) => food.id === dragFoodId)?.effect !==
        "recovery"
    ) {
      announcePetAction(
        `${name} needs Comfort soup or Sunny stew while their mood is low.`
      );
    }
    setDragFoodId(null);
    setDragPosition(null);
  };

  const loginPrompt = (
    <div className="pet-game-fade-enter absolute left-1/2 top-16 z-30 flex w-[min(90%,24rem)] -translate-x-1/2 items-center justify-between gap-3 rounded-full bg-white/85 px-4 py-2 text-[#143b2f] shadow-sm backdrop-blur">
      <p className="text-[10px] font-bold">
        Log in to care for {name} and save your streak.
      </p>
      <Link
        href="/"
        className="inline-flex shrink-0 rounded-full bg-[#143b2f] px-3 py-1.5 text-[9px] font-bold text-white"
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
              disabled={
                !isLoggedIn ||
                isLoading ||
                fedToday ||
                (moodIsLow && food.effect !== "recovery")
              }
              onPointerDown={(event) => handleFoodPointerDown(food.id, event)}
              onPointerCancel={cancelFoodDrag}
              onClick={() => setSelectedFoodId(food.id)}
              className={`pet-game-item-enter relative flex min-w-14 flex-col items-center gap-0.5 rounded-xl px-2 py-1 text-slate-700 transition ${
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
      <div className="flex items-center gap-4 px-5 pt-2 text-[9px] text-[#143b2f]/70">
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center justify-between">
            <span className="font-bold">Mood</span>
            <span>{progress.happiness}%</span>
          </div>
          <div
            className="h-1.5 overflow-hidden rounded-full bg-[#143b2f]/10"
            role="meter"
            aria-label={`${name}'s mood`}
            aria-valuetext={`Mood decreases ${PET_DAILY_MOOD_DECAY} points per inactive day; current mood ${progress.happiness} percent`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress.happiness}
          >
            <div
              className={`h-full rounded-full ${
                moodIsLow ? "bg-rose-500" : "bg-emerald-600"
              }`}
              style={{ width: `${progress.happiness}%` }}
            />
          </div>
          <p className={moodIsLow ? "mt-1 font-bold text-rose-700" : "mt-1"}>
            {moodIsLow
              ? "Low mood: feed Comfort soup or Sunny stew"
              : fedToday
                ? "Fed today · mood improves with play and petting"
                : dragFoodId
                  ? `Drop ${PET_FOOD_ITEMS.find((food) => food.id === dragFoodId)?.name} at ${name}'s mouth`
                  : isPetting
                    ? "Keep a gentle, steady rub"
                    : `Feed daily for a streak · mood drops ${PET_DAILY_MOOD_DECAY}/day without petting or play`}
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1">
          <Flame className="h-3 w-3 text-orange-600" />
          {visibleStreak}
        </span>
        <button
          type="button"
          onClick={isCompanionFollowing ? onDisableCompanion : onEnableCompanion}
          aria-label={
            isCompanionFollowing
              ? `Stop ${name} from following you around the recycler app`
              : `Let ${name} follow you around the recycler app`
          }
          title={isCompanionFollowing ? "Stop following" : "Follow"}
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/70 px-2 py-1 font-bold text-emerald-900 transition-colors hover:bg-white"
        >
          <PawPrint className="h-3.5 w-3.5" />
          <span>{isCompanionFollowing ? "Stop" : "Follow"}</span>
        </button>
      </div>
    </div>
  );

  const renderWardrobePanel = () => (
    <section
      key={customizeMode}
      className="pet-game-panel-enter absolute left-3 right-3 top-20 z-30 mx-auto max-h-[58%] w-full max-w-sm overflow-y-auto rounded-2xl bg-[#fffaf4]/95 p-3 text-[#143b2f] shadow-xl backdrop-blur"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-extrabold">Wardrobe</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setCustomizeMode(customizeMode === "pet" ? "accessories" : "pet")
            }
            className="text-[9px] font-bold text-emerald-800"
          >
            {customizeMode === "pet" ? "Accessories" : "Pet"}
          </button>
          <button
            type="button"
            onClick={() => {
              setCustomizeMode(null);
              setPetDestination(null);
            }}
            aria-label="Close wardrobe"
            className="p-1 text-[#143b2f]/70"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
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
                <p className="mt-1 text-[9px] text-slate-500">Coming soon</p>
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
              <p className="text-[9px] text-slate-500">No accessories yet.</p>
            )}
          </div>
        </div>
      )}
    </section>
  );

  const renderPlayPanel = () => (
    <section className="pet-game-panel-enter absolute right-3 top-20 z-30 w-[min(20rem,calc(100%-1.5rem))] rounded-2xl bg-[#fffaf4]/95 p-4 text-[#143b2f] shadow-xl backdrop-blur">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-extrabold">Outside play</h2>
        <button
          type="button"
          onClick={() => {
            setIsPlayPanelOpen(false);
            setPetDestination(null);
          }}
          aria-label="Close outside play"
          className="p-1 text-[#143b2f]/70"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      {equippedToy ? (
        <>
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-emerald-50 p-3">
            <span className="text-3xl" aria-hidden="true">{equippedToy.icon}</span>
            <div>
              <p className="text-[11px] font-bold">{equippedToy.name}</p>
              <p className="text-[9px] text-slate-600">{equippedToy.description}</p>
            </div>
          </div>
          <button
            type="button"
            disabled={!isLoggedIn || isLoading}
            onClick={() => {
              if (onPlay()) {
                showReaction("💖");
                announcePetAction(
                  `${name} is excited to play with ${equippedToy.name}. The mini-game is coming soon!`
                );
              }
            }}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#143b2f] px-4 py-2 text-[10px] font-bold text-white disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Play with {equippedToy.name}
          </button>
        </>
      ) : (
        <p className="mt-3 text-[10px] leading-relaxed text-slate-600">
          Your toys will live here. Each toy will have its own mini-game.
        </p>
      )}
      <button
        type="button"
        onClick={() => openStore("toy")}
        className="mt-2 inline-flex w-full items-center justify-center gap-1 rounded-full bg-white px-4 py-2 text-[10px] font-bold text-emerald-900"
      >
        <Gamepad2 className="h-3.5 w-3.5" />
        {equippedToy ? "Browse toys" : "Find a toy"}
      </button>
    </section>
  );

  const renderAchievements = () => (
    <section
      role="dialog"
      aria-label="Planned level achievements"
      className="pet-game-panel-enter absolute right-3 top-16 z-50 max-h-[70%] w-[min(22rem,calc(100%-1.5rem))] overflow-y-auto rounded-2xl bg-[#fffaf4]/95 p-4 text-[#143b2f] shadow-xl backdrop-blur"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-extrabold">Level achievements</h2>
        <button
          type="button"
          onClick={() => setIsAchievementsOpen(false)}
          aria-label="Close achievements"
          className="p-1 text-[#143b2f]/70"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-1 text-[9px] leading-relaxed text-slate-600">
        Leveling and rewards are still being designed. These milestones are
        placeholders.
      </p>
      <div className="mt-3 space-y-2">
        {LEVEL_MILESTONES.map((level) => (
          <div
            key={level}
            className="flex items-center justify-between gap-3 rounded-xl bg-emerald-50 px-3 py-2"
          >
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-600" />
              <span className="text-[10px] font-bold">Level {level}</span>
            </div>
            <span className="text-right text-[9px] text-slate-600">
              Achievement + reward TBD
            </span>
          </div>
        ))}
      </div>
    </section>
  );

  const renderRooms = () => (
    <div
      className="pet-game-screen-enter relative flex min-h-0 flex-1 flex-col overflow-hidden"
      onPointerMove={handleScenePointerMove}
      onPointerUp={handleScenePointerUp}
      onPointerCancel={cancelFoodDrag}
    >
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        <div
          ref={roomScrollerRef}
          tabIndex={0}
          role="region"
          aria-label="Wide pet room; scroll horizontally to explore"
          onWheel={handleRoomWheel}
          className="absolute inset-0 overflow-x-auto overflow-y-hidden overscroll-x-contain touch-pan-x [scrollbar-width:thin]"
          style={{ scrollbarColor: "#b9a783 transparent" }}
        >
          <div className="relative flex h-full w-[180%] shrink-0 flex-col">
            <PetRoomScene
              name={name}
              species={species}
              progress={progress}
              furniturePlacements={furniturePlacements}
              petCondition={progress.petCondition}
              petIsUsingChair={petIsUsingChair}
              isPetting={isPetting}
              petReaction={petReaction}
              petDestinationX={petDestinationX}
              onActionMessage={announcePetAction}
              petMouthRef={petMouthRef}
              onPetPointerDown={handlePetPointerDown}
              onPetPointerMove={handlePetPointerMove}
              onPetPointerUp={handlePetPointerUp}
            />
            {!placementItem && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlayPanelOpen(false);
                    setIsAchievementsOpen(false);
                    setCustomizeMode("pet");
                    setPetIsUsingChair(false);
                    setPetDestination("wardrobe");
                  }}
                  className="absolute bottom-[8%] left-3 z-20 rounded-lg p-1 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 sm:left-6"
                  aria-label={`Open wardrobe cabinet to customize ${name}`}
                >
                  <span
                    className="relative block h-24 w-14 rounded-t-md border-[3px] border-[#69452f] bg-gradient-to-r from-[#b97d4b] via-[#d4a06f] to-[#b97d4b] shadow-md sm:h-32 sm:w-16"
                    aria-hidden="true"
                  >
                    <span className="absolute inset-1 rounded-t-sm border border-[#f0cba6]/70" />
                    <span className="absolute left-1/2 top-1 h-1 w-6 -translate-x-1/2 rounded bg-[#f0cba6]/80" />
                    <span className="absolute right-1.5 top-1/2 h-2 w-1.5 -translate-y-1/2 rounded-full bg-[#69452f]" />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCustomizeMode(null);
                    setIsAchievementsOpen(false);
                    setIsPlayPanelOpen(true);
                    setPetIsUsingChair(false);
                    setPetDestination("outside");
                  }}
                  className="absolute bottom-[8%] right-3 z-20 rounded-lg p-1 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 sm:right-6"
                  aria-label={`Open the outside play door for ${name}`}
                >
                  <span
                    className="relative block h-24 w-14 rounded-t-[1.75rem] border-[3px] border-[#5b4836] bg-gradient-to-r from-[#986440] via-[#c18a59] to-[#9b6841] shadow-md sm:h-32 sm:w-16"
                    aria-hidden="true"
                  >
                    <span className="absolute inset-x-1.5 bottom-1.5 top-5 rounded-t-[1.25rem] border border-[#eac79f]/70 bg-gradient-to-b from-sky-100 via-emerald-100 to-emerald-300" />
                    <span className="absolute left-1.5 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full border border-amber-900/40 bg-amber-300 shadow-sm" />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setScreen("decorate");
                    setPetIsUsingChair(false);
                    setPetDestination(null);
                    setCustomizeMode(null);
                    setIsPlayPanelOpen(false);
                  }}
                  className="absolute left-1/2 top-20 z-20 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-white/60 px-3 py-1.5 text-[9px] font-bold text-[#143b2f]/75"
                  aria-label="Decorate room"
                >
                  <Paintbrush className="h-3 w-3" />
                  Decorate
                </button>
              </>
            )}
          </div>
        </div>
        {placementItem && (
          <div
            role="group"
            aria-label={`Choose a place for ${placementItem.name}`}
            className="pet-game-fade-enter pointer-events-none absolute inset-0 z-30"
          >
            <div className="pointer-events-auto absolute left-1/2 top-[24%] flex -translate-x-1/2 items-center gap-3 rounded-full bg-[#fffaf4]/95 px-4 py-2 text-center text-[10px] font-bold text-[#143b2f] shadow-lg">
              <span>Choose an open spot for {placementItem.name}</span>
              <button
                type="button"
                onClick={cancelFurniturePlacement}
                className="rounded-full bg-[#143b2f]/10 px-2 py-1"
              >
                Cancel
              </button>
            </div>
            {ROOM_FURNITURE_SPOTS.map((spot) => {
              const occupant = furniturePlacements.find(
                (placed) =>
                  placed.spot === spot.id && placed.item.id !== placementItem.id
              );
              return (
                <button
                  key={spot.id}
                  type="button"
                  disabled={!isLoggedIn || isLoading || Boolean(occupant)}
                  onClick={() => chooseFurnitureSpot(spot.id)}
                  style={{ left: spot.left }}
                  aria-label={
                    occupant
                      ? `${spot.label} occupied by ${occupant.item.name}`
                      : `Place ${placementItem.name} at ${spot.label}`
                  }
                  className="pointer-events-auto absolute bottom-[8%] z-30 flex min-w-24 -translate-x-1/2 flex-col items-center rounded-2xl border-2 border-dashed border-emerald-800/60 bg-white/80 px-3 py-2 text-[9px] font-extrabold text-[#143b2f] shadow-lg disabled:border-slate-400/50 disabled:bg-slate-100/80 disabled:text-slate-500"
                >
                  <span className="text-3xl" aria-hidden="true">
                    {occupant ? occupant.item.icon : placementItem.icon}
                  </span>
                  <span>{spot.label}</span>
                  <span className="text-[8px] font-medium">
                    {occupant ? "Occupied" : "Place here"}
                  </span>
                </button>
              );
            })}
          </div>
        )}
        {petActionMessage && !placementItem && (
          <div
            role="status"
            aria-live="polite"
            className="pet-game-fade-enter pointer-events-none absolute left-1/2 top-[32%] z-20 w-[min(90%,24rem)] -translate-x-1/2 rounded-2xl bg-white/85 px-4 py-2 text-center text-[10px] font-bold text-[#143b2f] shadow-md"
          >
            {petActionMessage}
          </div>
        )}
        <p
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 left-1/2 z-20 -translate-x-1/2 rounded-full bg-white/70 px-3 py-1 text-[9px] font-bold text-[#143b2f]/70 backdrop-blur-sm"
        >
          Swipe or scroll to explore
        </p>
        {customizeMode && renderWardrobePanel()}
        {isPlayPanelOpen && renderPlayPanel()}
      </div>
      {renderFoodTray()}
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
                const isFurniture = section.category === "furniture";
                const isPlaced = Boolean(progress.furniturePlacements[item.id]);
                const isEquippedWallpaper =
                  progress.equippedWallpaperId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={
                      !isLoggedIn ||
                      isLoading ||
                      (!isFurniture && isEquippedWallpaper)
                    }
                    onClick={() => {
                      if (isFurniture) {
                        beginFurniturePlacement(item.id);
                      } else {
                        onEquipStoreItem(item.id);
                      }
                    }}
                    aria-label={
                      isFurniture
                        ? `${isPlaced ? "Move" : "Add"} ${item.name} in the room`
                        : `${isEquippedWallpaper ? "Applied" : "Apply"} ${item.name}`
                    }
                    className="flex min-w-20 flex-col items-center gap-1 rounded-xl bg-white/70 px-2 py-2 text-[9px] text-[#143b2f] disabled:opacity-50"
                  >
                    <span className="text-2xl">{item.icon}</span>
                    <span className="font-bold">{item.name}</span>
                    <span className="text-[8px]">
                      {isFurniture
                        ? isPlaced
                          ? "Move"
                          : "Add to room"
                        : isEquippedWallpaper
                          ? "Applied"
                          : "Apply"}
                    </span>
                  </button>
                );
              })}
              {section.items.length === 0 && (
                <p className="text-[10px] text-slate-500">Nothing here yet</p>
              )}
            </div>
          </section>
        ))}
      </div>
    );
  };

  const currencyDescription =
    currencyInfo === "recyclingPoints"
      ? "Bottle points · Earn from accepted bottle deposits. Trade them for pet food currency or room items."
      : currencyInfo === "adCredits"
        ? "Ad credits · Watch an ad preview to earn credits, then trade them for pet food currency or eligible items."
        : currencyInfo === "petFoodCurrency"
          ? "Pet food currency · Convert bottle points or ad credits at a 1:1 rate, then spend it on food."
          : "";

  return (
    <div className="relative flex min-h-0 w-full flex-1 justify-center overflow-hidden bg-[#101915] text-slate-800">
      <div
        ref={gameFrameRef}
        className="relative flex h-full min-h-0 w-full flex-col overflow-hidden bg-[#f3eadc] shadow-2xl"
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
              onClick={() =>
                setCurrencyInfo(
                  currencyInfo === "petFoodCurrency" ? null : "petFoodCurrency"
                )
              }
              aria-label={`Pet food currency: ${progress.petFoodCurrency}`}
              className="inline-flex items-center gap-1 text-xs font-bold"
            >
              <Bone className="h-4 w-4 text-orange-700" />
              {progress.petFoodCurrency}
            </button>
            <button
              type="button"
              onClick={() => openStore()}
              aria-label="Open currency and item shop"
              className="ml-1 p-1 text-[#143b2f]/75"
            >
              <ShoppingBag className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setIsAchievementsOpen((open) => !open)}
              aria-label="Level achievements"
              aria-expanded={isAchievementsOpen}
              className="p-1 text-[#143b2f]/75"
            >
              <Trophy className="h-5 w-5" />
            </button>
            {currencyInfo && (
              <div
                role="status"
                className="pet-game-panel-enter absolute right-0 top-9 z-50 w-56 rounded-xl bg-[#143b2f]/95 p-3 text-[10px] leading-relaxed text-white shadow-lg"
              >
                {currencyDescription}
                <button
                  type="button"
                  onClick={() =>
                    openStore(
                      currencyInfo === "petFoodCurrency" ? "food" : "all"
                    )
                  }
                  className="ml-1 font-bold underline"
                >
                  Open shop
                </button>
              </div>
            )}
            <div
              aria-live="polite"
              aria-label="Recent purchases and currency changes"
              className="pointer-events-none absolute right-0 top-full z-[70] mt-1 w-max max-w-[calc(100vw-1rem)] overflow-visible transition-[height] duration-300 ease-out motion-reduce:transition-none"
              style={{
                height: `${transactionToasts.length * TRANSACTION_TOAST_SPACING}px`,
              }}
            >
              {transactionToasts.map((toast, index) => {
                const isVisible = toast.isVisible && !toast.isLeaving;
                const opacity = toast.isLeaving
                  ? 0
                  : toast.isVisible
                    ? Math.max(0.5, 1 - index * 0.15)
                    : 0;
                const transform = toast.isLeaving
                  ? "translateX(16px)"
                  : toast.isVisible
                    ? "translateX(0)"
                    : "translateX(20px)";
                const message = [
                  ...toast.currencyChanges.map(
                    ({ label, amount }) =>
                      `${amount > 0 ? "+" : ""}${amount} ${label}`
                  ),
                  ...toast.itemChanges.map(
                    ({ label, amount }) => `${label} +${amount}`
                  ),
                ].join(", ");

                return (
                  <div
                    key={toast.id}
                    role="status"
                    aria-label={message}
                    aria-hidden={!isVisible}
                    className="pointer-events-none absolute right-0 flex justify-end whitespace-nowrap transition-[bottom,opacity,transform] duration-300 ease-out motion-reduce:transition-none"
                    style={{
                      bottom: `${index * TRANSACTION_TOAST_SPACING}px`,
                      opacity,
                      transform,
                    }}
                  >
                    <div className="flex min-h-10 max-w-[calc(100vw-1rem)] items-center gap-1.5 rounded-2xl bg-[#fffaf4]/95 px-2.5 py-1 shadow-lg ring-1 ring-[#143b2f]/10">
                      {toast.currencyChanges.map(({ key, label, amount }) => (
                        <span
                          key={key}
                          className={`inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-1 text-[9px] font-extrabold ${
                            amount > 0 ? "text-emerald-800" : "text-rose-700"
                          }`}
                        >
                          <span>
                            {amount > 0 ? "+" : ""}
                            {amount}
                          </span>
                          <span>{label}</span>
                          <span aria-hidden="true">
                            {amount > 0 ? "✨" : "↘"}
                          </span>
                        </span>
                      ))}
                      {toast.itemChanges.map(({ id, label, icon, amount }) => (
                        <span
                          key={id}
                          title={label}
                          className="inline-flex min-w-0 items-center gap-1 rounded-full bg-white/90 px-2 py-1 text-[9px] font-extrabold text-[#143b2f]"
                        >
                          <span aria-hidden="true" className="text-sm">
                            {icon}
                          </span>
                          <span className="max-w-24 truncate">{label}</span>
                          <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-emerald-800">
                            +{amount}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </header>

        {isAchievementsOpen && renderAchievements()}

        {screen === "rooms" ? (
          renderRooms()
        ) : (
          <main className="pet-game-screen-enter min-h-0 flex-1 overflow-y-auto bg-[#f3eadc] px-4 pb-4 pt-3">
            <div className="mx-auto w-full max-w-sm">
              {screen === "store" && (
                <PetStore
                  key={storeCategory}
                  progress={progress}
                  isLoading={isLoading || !isLoggedIn}
                  initialCategory={storeCategory}
                  onPurchase={onPurchaseStoreItem}
                  onEquip={handleEquipStoreItem}
                  onConvertToPetFood={onConvertToPetFood}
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

        {screen === "rooms" && isLoading && (
          <div className="absolute inset-0 z-50 grid place-items-center bg-white/60 text-xs text-slate-600">
            Loading your pet…
          </div>
        )}
        {screen === "rooms" &&
          !isLoggedIn &&
          !customizeMode &&
          !isPlayPanelOpen &&
          loginPrompt}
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
