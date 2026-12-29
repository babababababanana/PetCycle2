"use client";
import React, { createContext, useContext, useState, useEffect } from "react";
import {
  AuthUser,
  UserRole,
  MachineData,
  ShelterData,
  SystemAlert,
  TransactionItem,
  LeaderboardEntry,
  PetGameProgress,
  PetColor,
  PetCondition,
  PetFoodId,
  PetFoodPackId,
  RoomFurnitureSpot,
  PetStoreCurrency,
} from "./types";
import {
  DEMO_USERS,
  INITIAL_MACHINES,
  INITIAL_SHELTERS,
  INITIAL_ALERTS,
  INITIAL_TRANSACTIONS,
  INITIAL_LEADERBOARD,
} from "./mock-data";
import {
  PET_COLORS,
  PET_DAILY_MOOD_DECAY,
  PET_FOOD_ITEMS,
  PET_FOOD_PACKS,
  PET_LOW_MOOD_THRESHOLD,
  PET_STORE_ITEMS,
} from "./pet-game";
import { createClient } from "./supabase/client";
import type { AuthChangeEvent, Session, User } from "@supabase/supabase-js";

interface PetCycleStoreContextType {
  currentUser: AuthUser | null;
  currentRole: UserRole | null;
  loginAs: (role: UserRole) => void;
  setAuthUser: (user: AuthUser | null) => void;
  logout: () => void;
  // Data
  machines: MachineData[];
  shelters: ShelterData[];
  alerts: SystemAlert[];
  transactions: TransactionItem[];
  leaderboard: LeaderboardEntry[];
  petGame: PetGameProgress;
  petGameReady: boolean;
  petGameError: string | null;
  // Actions
  refillFood: (
    machineId: string,
    foodType: "cat" | "dog",
    gramsAdded: number,
    expiryDate: string
  ) => void;
  collectBin: (machineId: string, binType: "bottles" | "cans" | "both") => void;
  resolveAlert: (alertId: string) => void;
  depositItem: (
    machineId: string,
    itemType: "bottle" | "can",
    foodType: "cat" | "dog"
  ) => void;
  feedPet: (foodId: PetFoodId) => boolean;
  playWithPet: () => boolean;
  earnPetAdCredit: () => boolean;
  convertToPetFood: (source: PetStoreCurrency, amount: number) => boolean;
  purchasePetFood: (foodId: PetFoodId) => boolean;
  purchasePetFoodPack: (packId: PetFoodPackId) => boolean;
  purchasePetStoreItem: (itemId: string) => boolean;
  equipPetStoreItem: (itemId: string) => boolean;
  placePetFurniture: (itemId: string, spot: RoomFurnitureSpot) => boolean;
  setPetColor: (color: PetColor) => boolean;
}

const PetCycleStoreContext = createContext<PetCycleStoreContextType | undefined>(
  undefined
);

const STORAGE_KEY_AUTH = "petcycle_auth_user_v1";
const PET_GAME_STORAGE_KEY = "petcycle_pet_game_v1";
const DEMO_PET_SEED_KEY = "petcycle_demo_pet_seed_v1";
const DEMO_PET_STORE_ITEM_IDS = [
  "cozy-chair",
  "plant-shelf",
  "bottle-ball",
  "feather-wand",
  "star-cap",
  "meadow-wallpaper",
];
const PET_ILLNESS_INACTIVITY_DAYS = 3;
const PET_ILLNESS_CHANCE = 0.75;
const INITIAL_PET_GAME: PetGameProgress = {
  recyclingPoints: 0,
  adCredits: 0,
  petFoodCurrency: 0,
  foodServings: 0,
  foodInventory: {
    kibble: 0,
    fish: 0,
    "veggie-treat": 0,
    "berry-bites": 0,
    "comfort-soup": 0,
    "sunny-stew": 0,
  },
  petCondition: "healthy",
  lastConditionCheckDate: null,
  lastMoodDecayDate: null,
  lastMoodInteractionDate: null,
  streakDays: 0,
  lastFedDate: null,
  happiness: 70,
  playCount: 0,
  ownedStoreItemIds: [],
  equippedFurnitureId: null,
  furniturePlacements: {},
  equippedToyId: null,
  equippedAccessoryId: null,
  equippedWallpaperId: null,
  petColor: "peach",
};

function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function daysBetweenDateKeys(earlier: string, later: string): number {
  const toUtcDay = (key: string) => {
    const [year, month, day] = key.split("-").map(Number);
    return Date.UTC(year, month - 1, day);
  };
  return (toUtcDay(later) - toUtcDay(earlier)) / 86_400_000;
}

function addDaysToDateKey(dateKey: string, days: number): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

function applyDailyMoodDecay(
  progress: PetGameProgress,
  today: string
): PetGameProgress {
  if (!progress.lastMoodDecayDate) {
    return { ...progress, lastMoodDecayDate: today };
  }

  const daysSinceCheck = daysBetweenDateKeys(progress.lastMoodDecayDate, today);
  if (daysSinceCheck <= 0) return progress;

  let happiness = progress.happiness;
  for (let day = 1; day <= daysSinceCheck; day += 1) {
    const inactiveDate = addDaysToDateKey(progress.lastMoodDecayDate, day - 1);
    if (progress.lastMoodInteractionDate !== inactiveDate) {
      happiness = Math.max(0, happiness - PET_DAILY_MOOD_DECAY);
      if (happiness === 0) break;
    }
  }

  return { ...progress, happiness, lastMoodDecayDate: today };
}

function isPetColor(value: unknown): value is PetColor {
  return PET_COLORS.some((color) => color.id === value);
}

function isPetCondition(value: unknown): value is PetCondition {
  return value === "healthy" || value === "sick" || value === "starving";
}

function isRoomFurnitureSpot(value: unknown): value is RoomFurnitureSpot {
  return value === "left" || value === "center" || value === "right";
}

function isFurniturePlacementMap(
  value: unknown
): value is Record<string, RoomFurnitureSpot> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const placements = Object.entries(value);
  return (
    placements.every(
      ([itemId, spot]) =>
        PET_STORE_ITEMS.some(
          (item) => item.id === itemId && item.category === "furniture"
        ) && isRoomFurnitureSpot(spot)
    ) &&
    new Set(placements.map(([, spot]) => spot)).size === placements.length
  );
}

function parsePetGameProgress(value: string | null): PetGameProgress {
  if (!value) return INITIAL_PET_GAME;

  const parsed: unknown = JSON.parse(value);
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("Saved pet progress is not an object.");
  }
  const data = parsed as Record<string, unknown>;
  const isNonNegativeInteger = (item: unknown): item is number =>
    typeof item === "number" && Number.isInteger(item) && item >= 0;
  const petFoodCurrency =
    data.petFoodCurrency === undefined ? 0 : data.petFoodCurrency;
  const ownedStoreItemIds =
    data.ownedStoreItemIds === undefined ? [] : data.ownedStoreItemIds;
  const equippedFurnitureId =
    data.equippedFurnitureId === undefined ? null : data.equippedFurnitureId;
  const furniturePlacements =
    data.furniturePlacements === undefined
      ? typeof equippedFurnitureId === "string"
        ? { [equippedFurnitureId]: "center" }
        : {}
      : data.furniturePlacements;
  const equippedToyId =
    data.equippedToyId === undefined ? null : data.equippedToyId;
  const equippedAccessoryId =
    data.equippedAccessoryId === undefined ? null : data.equippedAccessoryId;
  const equippedWallpaperId =
    data.equippedWallpaperId === undefined ? null : data.equippedWallpaperId;
  const petColor = data.petColor === undefined ? "peach" : data.petColor;
  const petCondition =
    data.petCondition === undefined ? "healthy" : data.petCondition;
  const lastConditionCheckDate =
    data.lastConditionCheckDate === undefined
      ? null
      : data.lastConditionCheckDate;
  const lastMoodDecayDate =
    data.lastMoodDecayDate === undefined ? null : data.lastMoodDecayDate;
  const lastMoodInteractionDate =
    data.lastMoodInteractionDate === undefined
      ? null
      : data.lastMoodInteractionDate;
  const legacyFoodInventory = {
    kibble:
      typeof data.foodServings === "number" &&
      Number.isInteger(data.foodServings) &&
      data.foodServings >= 0
        ? data.foodServings
        : 0,
    fish: 0,
    "veggie-treat": 0,
    "berry-bites": 0,
    "comfort-soup": 0,
    "sunny-stew": 0,
  };
  const storedFoodInventory = data.foodInventory;
  const foodInventory =
    storedFoodInventory === undefined
      ? legacyFoodInventory
      : typeof storedFoodInventory === "object" &&
          storedFoodInventory !== null &&
          !Array.isArray(storedFoodInventory)
        ? (() => {
            const inventory = storedFoodInventory as Record<string, unknown>;
            return {
              kibble:
                inventory.kibble === undefined ? 0 : inventory.kibble,
              fish: inventory.fish === undefined ? 0 : inventory.fish,
              "veggie-treat":
                inventory["veggie-treat"] === undefined
                  ? 0
                  : inventory["veggie-treat"],
              "berry-bites":
                inventory["berry-bites"] === undefined
                  ? 0
                  : inventory["berry-bites"],
              "comfort-soup":
                inventory["comfort-soup"] === undefined
                  ? 0
                  : inventory["comfort-soup"],
              "sunny-stew":
                inventory["sunny-stew"] === undefined
                  ? 0
                  : inventory["sunny-stew"],
            };
          })()
        : storedFoodInventory;
  const isPetFoodInventory = (
    value: unknown
  ): value is Record<PetFoodId, number> => {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      return false;
    }

    const inventory = value as Record<string, unknown>;
    return (
      PET_FOOD_ITEMS.every(
        (food) =>
          Number.isInteger(inventory[food.id]) &&
          (inventory[food.id] as number) >= 0
      ) && Object.keys(inventory).length === PET_FOOD_ITEMS.length
    );
  };

  if (
    !isNonNegativeInteger(data.recyclingPoints) ||
    !isNonNegativeInteger(data.adCredits) ||
    !isNonNegativeInteger(petFoodCurrency) ||
    !isNonNegativeInteger(data.foodServings) ||
    !isNonNegativeInteger(data.streakDays) ||
    !isNonNegativeInteger(data.playCount) ||
    typeof data.happiness !== "number" ||
    !Number.isInteger(data.happiness) ||
    data.happiness < 0 ||
    data.happiness > 100 ||
    (data.lastFedDate !== null &&
      (typeof data.lastFedDate !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(data.lastFedDate))) ||
    !Array.isArray(ownedStoreItemIds) ||
    !ownedStoreItemIds.every((item) => typeof item === "string") ||
    (equippedFurnitureId !== null && typeof equippedFurnitureId !== "string") ||
    !isFurniturePlacementMap(furniturePlacements) ||
    (equippedToyId !== null && typeof equippedToyId !== "string") ||
    (equippedAccessoryId !== null && typeof equippedAccessoryId !== "string") ||
    (equippedWallpaperId !== null && typeof equippedWallpaperId !== "string") ||
    !isPetColor(petColor) ||
    !isPetCondition(petCondition) ||
    (lastConditionCheckDate !== null &&
      (typeof lastConditionCheckDate !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(lastConditionCheckDate))) ||
    (lastMoodDecayDate !== null &&
      (typeof lastMoodDecayDate !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(lastMoodDecayDate))) ||
    (lastMoodInteractionDate !== null &&
      (typeof lastMoodInteractionDate !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(lastMoodInteractionDate))) ||
    !isPetFoodInventory(foodInventory) ||
    data.foodServings !==
      PET_FOOD_ITEMS.reduce((total, food) => total + foodInventory[food.id], 0)
  ) {
    throw new Error("Saved pet progress has an invalid shape.");
  }

  return {
    recyclingPoints: data.recyclingPoints,
    adCredits: data.adCredits,
    petFoodCurrency,
    foodServings: data.foodServings,
    foodInventory,
    petCondition,
    lastConditionCheckDate,
    lastMoodDecayDate,
    lastMoodInteractionDate,
    streakDays: data.streakDays,
    lastFedDate: data.lastFedDate,
    happiness: data.happiness,
    playCount: data.playCount,
    ownedStoreItemIds,
    equippedFurnitureId,
    furniturePlacements,
    equippedToyId,
    equippedAccessoryId,
    equippedWallpaperId,
    petColor,
  };
}

function addPetFood(
  progress: PetGameProgress,
  foodId: PetFoodId,
  servings: number
): PetGameProgress {
  return {
    ...progress,
    foodServings: progress.foodServings + servings,
    foodInventory: {
      ...progress.foodInventory,
      [foodId]: progress.foodInventory[foodId] + servings,
    },
  };
}

function seedDemoPetProgress(progress: PetGameProgress): PetGameProgress {
  const extraFood = Math.max(0, 100 - progress.foodServings);
  const ownedStoreItemIds = Array.from(
    new Set([...progress.ownedStoreItemIds, ...DEMO_PET_STORE_ITEM_IDS])
  );
  const equippedFurnitureId = progress.equippedFurnitureId ?? "cozy-chair";
  const furniturePlacements: PetGameProgress["furniturePlacements"] =
    Object.keys(progress.furniturePlacements).length > 0
      ? progress.furniturePlacements
      : { [equippedFurnitureId]: "center" };

  return {
    ...progress,
    recyclingPoints: Math.max(100, progress.recyclingPoints),
    adCredits: Math.max(100, progress.adCredits),
    foodServings: progress.foodServings + extraFood,
    foodInventory: {
      ...progress.foodInventory,
      kibble: progress.foodInventory.kibble + extraFood,
    },
    ownedStoreItemIds,
    equippedFurnitureId,
    furniturePlacements,
    equippedToyId: progress.equippedToyId ?? "bottle-ball",
    equippedAccessoryId: progress.equippedAccessoryId ?? "star-cap",
    equippedWallpaperId:
      progress.equippedWallpaperId ?? "meadow-wallpaper",
  };
}

function applyReturnCondition(
  progress: PetGameProgress,
  today: string
): PetGameProgress {
  if (
    progress.petCondition !== "healthy" ||
    !progress.lastFedDate ||
    progress.lastConditionCheckDate === today ||
    daysBetweenDateKeys(progress.lastFedDate, today) <
      PET_ILLNESS_INACTIVITY_DAYS
  ) {
    return progress;
  }

  const condition =
    Math.random() < PET_ILLNESS_CHANCE
      ? Math.random() < 0.5
        ? "sick"
        : "starving"
      : "healthy";

  return {
    ...progress,
    petCondition: condition,
    lastConditionCheckDate: today,
    happiness:
      condition === "starving"
        ? Math.min(progress.happiness, 20)
        : condition === "sick"
          ? Math.min(progress.happiness, 35)
          : progress.happiness,
  };
}

export function PetCycleProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [machines, setMachines] = useState<MachineData[]>(INITIAL_MACHINES);
  const [shelters] = useState<ShelterData[]>(INITIAL_SHELTERS);
  const [alerts, setAlerts] = useState<SystemAlert[]>(INITIAL_ALERTS);
  const [transactions, setTransactions] = useState<TransactionItem[]>(
    INITIAL_TRANSACTIONS
  );
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(
    INITIAL_LEADERBOARD
  );
  const [petGamesByUser, setPetGamesByUser] = useState<
    Record<string, PetGameProgress>
  >({});
  const [petGameLoadedFor, setPetGameLoadedFor] = useState<string | null>(null);
  const [petGameError, setPetGameError] = useState<string | null>(null);

  // Restore stored session on mount & sync Supabase Google Auth
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_AUTH);
      if (stored) {
        const parsed = JSON.parse(stored) as AuthUser;
        queueMicrotask(() => {
          setCurrentUser(parsed);
        });
      }
    } catch {
      // Ignore parse errors
    }

    const hasAnonKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    if (process.env.NEXT_PUBLIC_SUPABASE_URL && hasAnonKey) {
      try {
        const supabase = createClient();
        supabase.auth.getUser().then(({ data }: { data: { user: User | null } }) => {
          const user = data.user;
          if (user) {
            const googleUser: AuthUser = {
              id: user.id,
              name:
                user.user_metadata?.full_name ||
                user.user_metadata?.name ||
                user.email?.split("@")[0] ||
                "Community Recycler",
              email: user.email || "",
              role: "user",
              avatar:
                user.user_metadata?.avatar_url ||
                user.user_metadata?.picture,
            };
            setCurrentUser(googleUser);
            try {
              localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(googleUser));
            } catch {}
          }
        });

        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
          if (session?.user) {
            const googleUser: AuthUser = {
              id: session.user.id,
              name:
                session.user.user_metadata?.full_name ||
                session.user.user_metadata?.name ||
                session.user.email?.split("@")[0] ||
                "Community Recycler",
              email: session.user.email || "",
              role: "user",
              avatar:
                session.user.user_metadata?.avatar_url ||
                session.user.user_metadata?.picture,
            };
            setCurrentUser(googleUser);
            try {
              localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(googleUser));
            } catch {}
          }
        });

        return () => {
          subscription.unsubscribe();
        };
      } catch (err) {
        console.error("Supabase auth sync error:", err);
      }
    }
  }, []);

  const petGameUserId = currentUser?.id;

  useEffect(() => {
    if (!petGameUserId) return;

    let active = true;
    let progress = INITIAL_PET_GAME;
    let loadError: string | null = null;
    try {
      const saved = localStorage.getItem(
        `${PET_GAME_STORAGE_KEY}_${petGameUserId}`
      );
      progress = parsePetGameProgress(saved);
      const shouldSeedDemo =
        petGameUserId === DEMO_USERS.user.id &&
        localStorage.getItem(DEMO_PET_SEED_KEY) !== "true";
      if (shouldSeedDemo) {
        progress = seedDemoPetProgress(progress);
      }

      const beforeConditionCheck = progress;
      progress = applyReturnCondition(progress, getLocalDateKey());
      progress = applyDailyMoodDecay(progress, getLocalDateKey());
      if (shouldSeedDemo || progress !== beforeConditionCheck) {
        localStorage.setItem(
          `${PET_GAME_STORAGE_KEY}_${petGameUserId}`,
          JSON.stringify(progress)
        );
      }
      if (shouldSeedDemo) {
        localStorage.setItem(DEMO_PET_SEED_KEY, "true");
      }
    } catch (error) {
      console.error("Could not load pet game progress:", error);
      loadError = "Pet progress could not be loaded from this device.";
    }

    queueMicrotask(() => {
      if (!active) return;
      setPetGamesByUser((previous) => ({
        ...previous,
        [petGameUserId]: progress,
      }));
      setPetGameError(loadError);
      setPetGameLoadedFor(petGameUserId);
    });

    return () => {
      active = false;
    };
  }, [petGameUserId]);

  const petGame =
    currentUser ? petGamesByUser[currentUser.id] ?? INITIAL_PET_GAME : INITIAL_PET_GAME;
  const petGameReady = !currentUser || petGameLoadedFor === currentUser.id;

  useEffect(() => {
    if (!petGameUserId || petGameLoadedFor !== petGameUserId) return;

    const moodTimer = setInterval(() => {
      const current = petGamesByUser[petGameUserId] ?? INITIAL_PET_GAME;
      const next = applyDailyMoodDecay(current, getLocalDateKey());
      if (next === current) return;

      try {
        localStorage.setItem(
          `${PET_GAME_STORAGE_KEY}_${petGameUserId}`,
          JSON.stringify(next)
        );
      } catch (error) {
        console.error("Could not save pet mood:", error);
        setPetGameError("Pet mood could not be saved. Check this device's storage.");
        return;
      }

      setPetGamesByUser((previous) => ({
        ...previous,
        [petGameUserId]: next,
      }));
      setPetGameError(null);
    }, 60_000);

    return () => clearInterval(moodTimer);
  }, [petGameUserId, petGameLoadedFor, petGamesByUser]);

  const updatePetGame = (
    update: (progress: PetGameProgress) => PetGameProgress
  ): boolean => {
    if (!currentUser || petGameLoadedFor !== currentUser.id) return false;

    const userId = currentUser.id;
    const next = update(petGamesByUser[userId] ?? INITIAL_PET_GAME);
    try {
      localStorage.setItem(
        `${PET_GAME_STORAGE_KEY}_${userId}`,
        JSON.stringify(next)
      );
    } catch (error) {
      console.error("Could not save pet game progress:", error);
      setPetGameError("Pet progress could not be saved. Check this device's storage.");
      return false;
    }

    setPetGamesByUser((previous) => ({ ...previous, [userId]: next }));
    setPetGameError(null);
    return true;
  };

  const feedPet = (foodId: PetFoodId): boolean => {
    if (!currentUser || petGameLoadedFor !== currentUser.id) return false;
    const today = getLocalDateKey();
    const current = petGamesByUser[currentUser.id] ?? INITIAL_PET_GAME;
    const food = PET_FOOD_ITEMS.find((item) => item.id === foodId);
    if (
      !food ||
      current.foodInventory[foodId] < 1 ||
      current.lastFedDate === today ||
      (current.happiness < PET_LOW_MOOD_THRESHOLD &&
        food.effect !== "recovery")
    ) {
      return false;
    }

    const daysSinceLastFeed = current.lastFedDate
      ? daysBetweenDateKeys(current.lastFedDate, today)
      : Number.POSITIVE_INFINITY;
    const isRecoveryFood = food.effect === "recovery";
    return updatePetGame((progress) => ({
      ...progress,
      foodServings: progress.foodServings - 1,
      foodInventory: {
        ...progress.foodInventory,
        [foodId]: progress.foodInventory[foodId] - 1,
      },
      streakDays: daysSinceLastFeed === 1 ? progress.streakDays + 1 : 1,
      lastFedDate: today,
      petCondition: isRecoveryFood ? "healthy" : progress.petCondition,
      happiness: isRecoveryFood ? 100 : progress.happiness,
      lastConditionCheckDate: today,
    }));
  };

  const playWithPet = (): boolean =>
    updatePetGame((progress) => ({
      ...progress,
      happiness: Math.min(100, progress.happiness + 15),
      playCount: progress.playCount + 1,
      lastMoodInteractionDate: getLocalDateKey(),
    }));

  const earnPetAdCredit = (): boolean =>
    updatePetGame((progress) => ({
      ...progress,
      adCredits: progress.adCredits + 1,
    }));

  const convertToPetFood = (
    source: PetStoreCurrency,
    amount: number
  ): boolean => {
    if (
      !Number.isSafeInteger(amount) ||
      amount <= 0 ||
      !currentUser ||
      petGameLoadedFor !== currentUser.id ||
      petGame[source] < amount
    ) {
      return false;
    }

    return updatePetGame((progress) => ({
      ...progress,
      [source]: progress[source] - amount,
      petFoodCurrency: progress.petFoodCurrency + amount,
    }));
  };

  const purchasePetFood = (foodId: PetFoodId): boolean => {
    const food = PET_FOOD_ITEMS.find((item) => item.id === foodId);
    if (
      !food ||
      !currentUser ||
      petGameLoadedFor !== currentUser.id ||
      petGame.petFoodCurrency < food.cost
    ) {
      return false;
    }

    return updatePetGame((progress) => ({
      ...addPetFood(progress, food.id, food.servings),
      petFoodCurrency: progress.petFoodCurrency - food.cost,
    }));
  };

  const purchasePetFoodPack = (packId: PetFoodPackId): boolean => {
    const pack = PET_FOOD_PACKS.find((item) => item.id === packId);
    if (!pack || !currentUser || petGameLoadedFor !== currentUser.id) {
      return false;
    }

    return updatePetGame((progress) => ({
      ...progress,
      petFoodCurrency: progress.petFoodCurrency + pack.currencyAmount,
    }));
  };

  const purchasePetStoreItem = (itemId: string): boolean => {
    const item = PET_STORE_ITEMS.find((storeItem) => storeItem.id === itemId);
    if (
      !item ||
      !currentUser ||
      petGameLoadedFor !== currentUser.id ||
      petGame.ownedStoreItemIds.includes(item.id) ||
      petGame[item.currency] < item.cost
    ) {
      return false;
    }

    return updatePetGame((progress) => ({
      ...progress,
      ...(item.currency === "recyclingPoints"
        ? { recyclingPoints: progress.recyclingPoints - item.cost }
        : { adCredits: progress.adCredits - item.cost }),
      ownedStoreItemIds: [...progress.ownedStoreItemIds, item.id],
    }));
  };

  const equipPetStoreItem = (itemId: string): boolean => {
    const item = PET_STORE_ITEMS.find((storeItem) => storeItem.id === itemId);
    if (
      !item ||
      !currentUser ||
      petGameLoadedFor !== currentUser.id ||
      !petGame.ownedStoreItemIds.includes(item.id)
    ) {
      return false;
    }

    switch (item.category) {
      case "furniture":
        return updatePetGame((progress) => ({
          ...progress,
          equippedFurnitureId: item.id,
        }));
      case "toy":
        return updatePetGame((progress) => ({
          ...progress,
          equippedToyId: item.id,
        }));
      case "accessory":
        return updatePetGame((progress) => ({
          ...progress,
          equippedAccessoryId: item.id,
        }));
      case "wallpaper":
        return updatePetGame((progress) => ({
          ...progress,
          equippedWallpaperId: item.id,
        }));
    }
  };

  const placePetFurniture = (
    itemId: string,
    spot: RoomFurnitureSpot
  ): boolean => {
    const item = PET_STORE_ITEMS.find(
      (storeItem) => storeItem.id === itemId
    );
    if (
      !item ||
      item.category !== "furniture" ||
      !currentUser ||
      petGameLoadedFor !== currentUser.id ||
      !petGame.ownedStoreItemIds.includes(item.id) ||
      Object.entries(petGame.furniturePlacements).some(
        ([placedItemId, placedSpot]) =>
          placedSpot === spot && placedItemId !== item.id
      )
    ) {
      return false;
    }

    return updatePetGame((progress) => ({
      ...progress,
      equippedFurnitureId: item.id,
      furniturePlacements: {
        ...progress.furniturePlacements,
        [item.id]: spot,
      },
    }));
  };

  const setPetColor = (color: PetColor): boolean =>
    updatePetGame((progress) => ({ ...progress, petColor: color }));

  const loginAs = (role: UserRole) => {
    const user = DEMO_USERS[role];
    if (user) {
      setCurrentUser(user);
      try {
        localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(user));
      } catch {}
    }
  };

  const setAuthUser = (user: AuthUser | null) => {
    setCurrentUser(user);
    if (user) {
      try {
        localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(user));
      } catch {}
    } else {
      try {
        localStorage.removeItem(STORAGE_KEY_AUTH);
      } catch {}
    }
  };

  const logout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem(STORAGE_KEY_AUTH);
    } catch {}

    const hasAnonKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    if (process.env.NEXT_PUBLIC_SUPABASE_URL && hasAnonKey) {
      try {
        const supabase = createClient();
        supabase.auth.signOut();
      } catch {}
    }
  };

  // Operational Action 1: Refill Pet Food
  const refillFood = (
    machineId: string,
    foodType: "cat" | "dog",
    gramsAdded: number,
    expiryDate: string
  ) => {
    setMachines((prev) =>
      prev.map((m) => {
        if (m.id !== machineId) return m;
        if (foodType === "cat") {
          const newAmount = Math.min(
            m.catFoodCapacityGrams,
            m.catFoodCurrentGrams + gramsAdded
          );
          return {
            ...m,
            catFoodCurrentGrams: newAmount,
            catFoodExpiryDate: expiryDate || m.catFoodExpiryDate,
            lastSync: "Just now",
            status:
              newAmount / m.catFoodCapacityGrams > 0.3
                ? m.bottlesCurrent / m.bottlesCapacity < 0.9
                  ? "online"
                  : "warning"
                : "warning",
          };
        } else {
          const newAmount = Math.min(
            m.dogFoodCapacityGrams,
            m.dogFoodCurrentGrams + gramsAdded
          );
          return {
            ...m,
            dogFoodCurrentGrams: newAmount,
            dogFoodExpiryDate: expiryDate || m.dogFoodExpiryDate,
            lastSync: "Just now",
          };
        }
      })
    );

    // Auto-resolve corresponding alert if any
    setAlerts((prev) =>
      prev.map((a) =>
        a.machineId === machineId && a.type === "low_food"
          ? { ...a, resolved: true }
          : a
      )
    );
  };

  // Operational Action 2: Collect Recyclable Bins
  const collectBin = (
    machineId: string,
    binType: "bottles" | "cans" | "both"
  ) => {
    setMachines((prev) =>
      prev.map((m) => {
        if (m.id !== machineId) return m;
        return {
          ...m,
          bottlesCurrent:
            binType === "bottles" || binType === "both" ? 0 : m.bottlesCurrent,
          cansCurrent:
            binType === "cans" || binType === "both" ? 0 : m.cansCurrent,
          lastSync: "Just now",
          status:
            m.catFoodCurrentGrams / m.catFoodCapacityGrams > 0.2
              ? "online"
              : "warning",
        };
      })
    );

    // Auto-resolve bin_full alert
    setAlerts((prev) =>
      prev.map((a) =>
        a.machineId === machineId && a.type === "bin_full"
          ? { ...a, resolved: true }
          : a
      )
    );
  };

  // Operational Action 3: Resolve Alert
  const resolveAlert = (alertId: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, resolved: true } : a))
    );
  };

  // Operational Action 4: Real-time Deposit
  const depositItem = (
    machineId: string,
    itemType: "bottle" | "can",
    foodType: "cat" | "dog"
  ) => {
    const dispensedGrams = itemType === "bottle" ? 20 : 30;

    if (currentUser?.role === "user" && itemType === "bottle") {
      updatePetGame((progress) => ({
        ...progress,
        recyclingPoints: progress.recyclingPoints + 1,
      }));
    }

    // 1. Update Machine state
    setMachines((prev) =>
      prev.map((m) => {
        if (m.id !== machineId) return m;
        const newBottles =
          itemType === "bottle" ? m.bottlesCurrent + 1 : m.bottlesCurrent;
        const newCans =
          itemType === "can" ? m.cansCurrent + 1 : m.cansCurrent;
        const newCatFood =
          foodType === "cat"
            ? Math.max(0, m.catFoodCurrentGrams - dispensedGrams)
            : m.catFoodCurrentGrams;
        const newDogFood =
          foodType === "dog"
            ? Math.max(0, m.dogFoodCurrentGrams - dispensedGrams)
            : m.dogFoodCurrentGrams;

        return {
          ...m,
          bottlesCurrent: newBottles,
          cansCurrent: newCans,
          catFoodCurrentGrams: newCatFood,
          dogFoodCurrentGrams: newDogFood,
          lastSync: "Just now",
        };
      })
    );

    // 2. Add Transaction
    const machine = machines.find((m) => m.id === machineId);
    const newTx: TransactionItem = {
      id: `tx-${Date.now()}`,
      machineId,
      machineCode: machine?.code || "PC-DEV",
      shelterId: machine?.shelterId || "shelter-paws",
      shelterName: machine?.shelterName || "PAWS Animal Rehabilitation",
      userDisplayName: currentUser?.name || "Juan D.",
      itemType,
      status: "accepted",
      foodDispensedGrams: dispensedGrams,
      foodType,
      timestamp: "Just now",
    };
    setTransactions((prev) => [newTx, ...prev]);

    // 3. Update User on Leaderboard
    setLeaderboard((prev) =>
      prev.map((entry) =>
        entry.isCurrentUser
          ? {
              ...entry,
              itemsRecycled: entry.itemsRecycled + 1,
              foodDonatedGrams: entry.foodDonatedGrams + dispensedGrams,
            }
          : entry
      )
    );
  };

  return (
    <PetCycleStoreContext.Provider
      value={{
        currentUser,
        currentRole: currentUser?.role || null,
        loginAs,
        setAuthUser,
        logout,
        machines,
        shelters,
        alerts,
        transactions,
        leaderboard,
        petGame,
        petGameReady,
        petGameError,
        refillFood,
        collectBin,
        resolveAlert,
        depositItem,
        feedPet,
        playWithPet,
        earnPetAdCredit,
        convertToPetFood,
        purchasePetFood,
        purchasePetFoodPack,
        purchasePetStoreItem,
        equipPetStoreItem,
        placePetFurniture,
        setPetColor,
      }}
    >
      {children}
    </PetCycleStoreContext.Provider>
  );
}

export function usePetCycleStore() {
  const context = useContext(PetCycleStoreContext);
  if (!context) {
    throw new Error(
      "usePetCycleStore must be used within a PetCycleProvider"
    );
  }
  return context;
}
