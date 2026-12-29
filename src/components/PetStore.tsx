"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Coins, Play, Sparkles } from "lucide-react";
import {
  PET_FOOD_ITEMS,
  PET_FOOD_PACKS,
  PET_STORE_ITEMS,
} from "@/lib/pet-game";
import type {
  PetFoodId,
  PetFoodPackId,
  PetGameProgress,
  PetStoreCategory,
  PetStoreCurrency,
} from "@/lib/types";

interface PetStoreProps {
  progress: PetGameProgress;
  isLoading: boolean;
  onPurchase: (itemId: string) => boolean;
  onEquip: (itemId: string) => boolean;
  onConvertToPetFood: (source: PetStoreCurrency, amount: number) => boolean;
  onPurchaseFood: (foodId: PetFoodId) => boolean;
  onPurchaseFoodPack: (packId: PetFoodPackId) => boolean;
  onEarnAdCredit: () => boolean;
  initialCategory?: PetStoreCategory | "food" | "all";
}

type CurrencyFilter = "all" | "ad" | "bottle";
type StoreCategoryFilter = PetStoreCategory | "food" | "all";

const CATEGORIES: { id: StoreCategoryFilter; label: string; icon: string }[] = [
  { id: "all", label: "All", icon: "✨" },
  { id: "food", label: "Food", icon: "🥣" },
  { id: "furniture", label: "Furniture", icon: "🪑" },
  { id: "toy", label: "Toys", icon: "🧸" },
  { id: "accessory", label: "Accessories", icon: "🎩" },
  { id: "wallpaper", label: "Wallpapers", icon: "🎨" },
];

function isEquipped(itemId: string, category: PetStoreCategory, progress: PetGameProgress) {
  switch (category) {
    case "furniture":
      return (
        progress.furniturePlacements[itemId] !== undefined ||
        progress.equippedFurnitureId === itemId
      );
    case "toy":
      return progress.equippedToyId === itemId;
    case "accessory":
      return progress.equippedAccessoryId === itemId;
    case "wallpaper":
      return progress.equippedWallpaperId === itemId;
  }
}

export default function PetStore({
  progress,
  isLoading,
  onPurchase,
  onEquip,
  onConvertToPetFood,
  onPurchaseFood,
  onPurchaseFoodPack,
  onEarnAdCredit,
  initialCategory = "all",
}: PetStoreProps) {
  const [activeCategory, setActiveCategory] =
    useState<StoreCategoryFilter>(initialCategory);
  const [currencyFilter, setCurrencyFilter] = useState<CurrencyFilter>("all");
  const [bottlePointAmount, setBottlePointAmount] = useState("1");
  const [adCreditAmount, setAdCreditAmount] = useState("1");
  const [message, setMessage] = useState("");
  const [isWatchingAd, setIsWatchingAd] = useState(false);
  const adTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (adTimeout.current) clearTimeout(adTimeout.current);
    },
    []
  );

  const matchesCurrency = (currency: "recyclingPoints" | "adCredits") =>
    currencyFilter === "all" ||
    (currencyFilter === "ad" && currency === "adCredits") ||
    (currencyFilter === "bottle" && currency === "recyclingPoints");

  const items = PET_STORE_ITEMS.filter(
    (item) =>
      (activeCategory === "all" || item.category === activeCategory) &&
      matchesCurrency(item.currency)
  );
  const foods =
    activeCategory === "all" || activeCategory === "food"
      ? PET_FOOD_ITEMS
      : [];
  const showMoneyPacks =
    (activeCategory === "all" || activeCategory === "food") &&
    currencyFilter === "all";

  const setActionMessage = (succeeded: boolean, successMessage: string) => {
    setMessage(
      succeeded
        ? successMessage
        : "That action couldn't be saved. Please try again."
    );
  };

  const canConvert = (source: PetStoreCurrency, rawAmount: string) => {
    const amount = Number(rawAmount);
    return (
      Number.isSafeInteger(amount) &&
      amount > 0 &&
      amount <= progress[source]
    );
  };

  const handleConvert = (source: PetStoreCurrency, rawAmount: string) => {
    const amount = Number(rawAmount);
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      setMessage("Enter a whole number greater than zero.");
      return;
    }

    if (amount > progress[source]) {
      setMessage("You don't have enough of that currency to convert.");
      return;
    }

    const sourceLabel =
      source === "recyclingPoints" ? "bottle point" : "ad credit";
    setActionMessage(
      onConvertToPetFood(source, amount),
      `${amount} ${sourceLabel}${amount === 1 ? "" : "s"} converted to ${amount} pet food currency.`
    );
  };

  const handleItemAction = (itemId: string, isOwned: boolean) => {
    const succeeded = isOwned ? onEquip(itemId) : onPurchase(itemId);
    const item = PET_STORE_ITEMS.find((storeItem) => storeItem.id === itemId);
    setActionMessage(
      succeeded,
      isOwned && item?.category === "furniture"
        ? "Choose an open spot for it in your pet's room."
        : isOwned
          ? "Item equipped in your pet's room!"
        : "Added to your collection. Equip it whenever you're ready!"
    );
  };

  const handleWatchAd = () => {
    if (isWatchingAd) return;
    setMessage("");
    setIsWatchingAd(true);
    adTimeout.current = setTimeout(() => {
      setIsWatchingAd(false);
      setActionMessage(
        onEarnAdCredit(),
        "Ad preview complete. You earned 1 ad credit."
      );
    }, 2500);
  };

  return (
    <div className="space-y-4 pb-5">
      <div className="text-[#143b2f]">
        <div>
          <div className="text-sm font-extrabold">Pet store</div>
          <div className="text-[10px] text-slate-500">
            Convert points or ad credits to pet food currency, then spend it on meals.
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={isLoading || isWatchingAd}
        onClick={handleWatchAd}
        className="inline-flex min-h-10 items-center gap-2 rounded-full bg-violet-100 px-4 text-xs font-bold text-violet-900 disabled:opacity-50"
      >
        <Play className="h-3.5 w-3.5 fill-current" />
        {isWatchingAd ? "Playing ad preview…" : "Watch ad · earn 1 credit"}
      </button>

      <section
        aria-label="Pet food currency converter"
        className="rounded-2xl bg-orange-50 p-3 text-[#143b2f]"
      >
        <h2 className="text-xs font-extrabold">Pet food currency converter</h2>
        <p className="mt-1 text-[9px] text-slate-600">
          1 bottle point or 1 ad credit = 1 pet food currency.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="space-y-2 rounded-xl bg-white/80 p-2">
            <label className="block text-[9px] font-bold">
              Bottle points ({progress.recyclingPoints})
              <input
                type="number"
                min={1}
                max={progress.recyclingPoints}
                step={1}
                value={bottlePointAmount}
                onChange={(event) => setBottlePointAmount(event.target.value)}
                aria-label="Bottle points to convert"
                className="mt-1 min-h-9 w-full rounded-lg border border-slate-200 px-2 text-xs"
              />
            </label>
            <button
              type="button"
              disabled={
                isLoading ||
                !canConvert("recyclingPoints", bottlePointAmount)
              }
              onClick={() =>
                handleConvert("recyclingPoints", bottlePointAmount)
              }
              className="w-full rounded-full bg-emerald-800 px-2 py-2 text-[9px] font-bold text-white disabled:opacity-40"
            >
              Convert to food
            </button>
          </div>
          <div className="space-y-2 rounded-xl bg-white/80 p-2">
            <label className="block text-[9px] font-bold">
              Ad credits ({progress.adCredits})
              <input
                type="number"
                min={1}
                max={progress.adCredits}
                step={1}
                value={adCreditAmount}
                onChange={(event) => setAdCreditAmount(event.target.value)}
                aria-label="Ad credits to convert"
                className="mt-1 min-h-9 w-full rounded-lg border border-slate-200 px-2 text-xs"
              />
            </label>
            <button
              type="button"
              disabled={isLoading || !canConvert("adCredits", adCreditAmount)}
              onClick={() => handleConvert("adCredits", adCreditAmount)}
              className="w-full rounded-full bg-violet-700 px-2 py-2 text-[9px] font-bold text-white disabled:opacity-40"
            >
              Convert to food
            </button>
          </div>
        </div>
      </section>

      <div
        className="flex gap-1 overflow-x-auto rounded-xl bg-slate-200/70 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="tablist"
        aria-label="Pet store categories"
      >
        {CATEGORIES.map((category) => (
          <button
            key={category.id}
            type="button"
            role="tab"
            aria-selected={activeCategory === category.id}
            onClick={() => setActiveCategory(category.id)}
            className={`flex min-h-12 min-w-max shrink-0 flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-lg px-2.5 text-[9px] font-bold transition ${
              activeCategory === category.id
                ? "bg-white text-[#143b2f] shadow-sm"
                : "text-slate-500"
            }`}
          >
            <span className="text-sm" aria-hidden="true">
              {category.icon}
            </span>
            {category.label}
          </button>
        ))}
      </div>

      <div
        className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1"
        role="group"
        aria-label="Store payment filters"
      >
        {(
          [
            ["all", "All"],
            ["ad", "Ad credits"],
            ["bottle", "Bottle points only"],
          ] as const
        ).map(([filter, label]) => (
          <button
            key={filter}
            type="button"
            aria-pressed={currencyFilter === filter}
            onClick={() => setCurrencyFilter(filter)}
            className={`min-h-9 rounded-lg px-1 text-[9px] font-bold transition ${
              currencyFilter === filter
                ? "bg-white text-[#143b2f] shadow-xs"
                : "text-slate-500"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {foods.length > 0 && (
        <section>
          <h2 className="mb-2 text-xs font-extrabold text-[#143b2f]">
            Food for Mochi
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {foods.map((food) => {
              const balance = progress[food.currency];
              return (
                <article
                  key={food.id}
                  className="flex min-h-36 flex-col rounded-2xl bg-white/80 p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl" aria-hidden="true">
                      {food.icon}
                    </span>
                    <span className="text-[9px] text-slate-500">
                      Owned {progress.foodInventory[food.id]}
                    </span>
                  </div>
                  <h3 className="mt-1 text-xs font-extrabold text-[#143b2f]">
                    {food.name}
                  </h3>
                  <p className="mt-0.5 flex-1 text-[9px] text-slate-500">
                    {food.description}
                  </p>
                  <button
                    type="button"
                    disabled={isLoading || balance < food.cost}
                    onClick={() =>
                      setActionMessage(
                        onPurchaseFood(food.id),
                        `${food.name} added to your food inventory.`
                      )
                    }
                    className="mt-2 rounded-full bg-emerald-800 px-2 py-2 text-[9px] font-bold text-white disabled:opacity-40"
                  >
                    {food.cost} food currency · Get {food.servings}
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {showMoneyPacks && (
        <section className="rounded-2xl bg-white/80 p-3">
          <h2 className="text-xs font-extrabold text-[#143b2f]">
            Pet food currency packs
          </h2>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {PET_FOOD_PACKS.map((pack) => (
              <button
                key={pack.id}
                type="button"
                disabled={isLoading}
                onClick={() =>
                  setActionMessage(
                    onPurchaseFoodPack(pack.id),
                    `Prototype purchase: ${pack.currencyAmount} pet food currency added. No payment was processed.`
                  )
                }
                className="flex min-h-12 items-center justify-between rounded-xl bg-orange-50 px-3 text-left text-xs font-bold text-orange-900 disabled:opacity-50"
              >
                <span>🥣 {pack.currencyAmount} food currency</span>
                <span>₱{pack.pricePesos}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-[9px] text-slate-500">
            Prototype only: no payment is processed.
          </p>
        </section>
      )}

      {items.length > 0 && (
        <section>
          <h2 className="mb-2 text-xs font-extrabold text-[#143b2f]">
            Room items
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {items.map((item) => {
              const isOwned = progress.ownedStoreItemIds.includes(item.id);
              const equipped = isEquipped(item.id, item.category, progress);
              const balance = progress[item.currency];
              const hasEnoughCurrency = balance >= item.cost;
              const currencyLabel =
                item.currency === "recyclingPoints" ? "points" : "ad credits";

              return (
                <article
                  key={item.id}
                  className="flex min-h-40 flex-col rounded-2xl bg-white/80 p-3"
                >
                  <div className="flex items-start justify-between gap-1">
                    <span className="flex h-10 w-10 items-center justify-center text-2xl" aria-hidden="true">
                      {item.icon}
                    </span>
                    {isOwned && (
                      <span className="text-[8px] font-extrabold text-emerald-800">
                        Owned
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 text-xs font-extrabold text-[#143b2f]">
                    {item.name}
                  </h3>
                  <p className="mt-0.5 flex-1 text-[9px] leading-relaxed text-slate-500">
                    {item.description}
                  </p>
                  <div className="my-2 flex items-center gap-1 text-[9px] font-bold text-slate-600">
                    {item.currency === "recyclingPoints" ? (
                      <Coins className="h-3 w-3 text-emerald-700" />
                    ) : (
                      <Sparkles className="h-3 w-3 text-violet-600" />
                    )}
                    {item.cost} {currencyLabel}
                  </div>
                  <button
                    type="button"
                    disabled={
                      isLoading ||
                      (isOwned && equipped && item.category !== "furniture") ||
                      (!isOwned && !hasEnoughCurrency)
                    }
                    onClick={() => handleItemAction(item.id, isOwned)}
                    className="w-full rounded-full bg-emerald-800 px-2 py-2 text-[9px] font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {equipped ? (
                      item.category === "furniture" ? (
                        "Move"
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <Check className="h-3 w-3" />
                          Equipped
                        </span>
                      )
                    ) : isOwned ? (
                      item.category === "furniture" ? "Place in room" : "Equip"
                    ) : hasEnoughCurrency ? (
                      "Get item"
                    ) : (
                      `Need more ${currencyLabel}`
                    )}
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {items.length === 0 && foods.length === 0 && (
        <p className="rounded-2xl bg-white/70 p-4 text-center text-xs text-slate-500">
          No items match this filter. Try another payment option.
        </p>
      )}

      {message && (
        <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2 text-center text-[10px] text-emerald-800">
          {message}
        </p>
      )}
    </div>
  );
}
