"use client";

import { useState } from "react";
import { Check, Coins, Sparkles } from "lucide-react";
import { PET_STORE_ITEMS } from "@/lib/pet-game";
import type { PetGameProgress, PetStoreCategory } from "@/lib/types";

interface PetStoreProps {
  progress: PetGameProgress;
  isLoading: boolean;
  onPurchase: (itemId: string) => boolean;
  onEquip: (itemId: string) => boolean;
}

const CATEGORIES: { id: PetStoreCategory; label: string; icon: string }[] = [
  { id: "furniture", label: "Furniture", icon: "🪑" },
  { id: "toy", label: "Toys", icon: "🧸" },
  { id: "accessory", label: "Accessories", icon: "🎩" },
  { id: "wallpaper", label: "Wallpapers", icon: "🎨" },
];

function isEquipped(itemId: string, category: PetStoreCategory, progress: PetGameProgress) {
  switch (category) {
    case "furniture":
      return progress.equippedFurnitureId === itemId;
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
}: PetStoreProps) {
  const [activeCategory, setActiveCategory] =
    useState<PetStoreCategory>("furniture");
  const [message, setMessage] = useState("");

  const items = PET_STORE_ITEMS.filter(
    (item) => item.category === activeCategory
  );

  const handleItemAction = (itemId: string, isOwned: boolean) => {
    const succeeded = isOwned ? onEquip(itemId) : onPurchase(itemId);
    setMessage(
      succeeded
        ? isOwned
          ? "Item equipped in your pet's room!"
          : "Added to your collection. Equip it whenever you're ready!"
        : "That action couldn't be saved. Please try again."
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-2xl bg-[#143b2f] p-3 text-white">
        <div>
          <div className="text-xs font-extrabold">Pet store</div>
          <div className="text-[10px] text-emerald-200">
            Most items are exclusive to bottle points.
          </div>
        </div>
        <div className="flex gap-2 text-[10px] font-bold">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-1">
            <Coins className="h-3 w-3 text-emerald-300" />
            {progress.recyclingPoints}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-1">
            <Sparkles className="h-3 w-3 text-violet-300" />
            {progress.adCredits}
          </span>
        </div>
      </div>

      <div
        className="grid grid-cols-4 gap-1 rounded-2xl bg-slate-200/70 p-1"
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
            className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[9px] font-bold transition ${
              activeCategory === category.id
                ? "bg-white text-[#143b2f] shadow-sm"
                : "text-slate-500"
            }`}
          >
            <span className="text-base" aria-hidden="true">
              {category.icon}
            </span>
            {category.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {items.map((item) => {
          const isOwned = progress.ownedStoreItemIds.includes(item.id);
          const equipped = isEquipped(item.id, item.category, progress);
          const balance = progress[item.currency];
          const hasEnoughCurrency = balance >= item.cost;
          const currencyLabel =
            item.currency === "recyclingPoints" ? "bottle points" : "ad credits";

          return (
            <article
              key={item.id}
              className="flex min-h-48 flex-col rounded-2xl border border-slate-200 bg-white p-3 shadow-xs"
            >
              <div className="flex items-start justify-between gap-1">
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-2xl"
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                {isOwned && (
                  <span className="rounded-full bg-emerald-100 px-2 py-1 text-[8px] font-extrabold text-emerald-800">
                    Owned
                  </span>
                )}
              </div>
              <h3 className="mt-2 text-xs font-extrabold text-[#143b2f]">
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
                  (isOwned && equipped) ||
                  (!isOwned && !hasEnoughCurrency)
                }
                onClick={() => handleItemAction(item.id, isOwned)}
                className={`w-full rounded-full px-2 py-2 text-[10px] font-extrabold transition disabled:cursor-not-allowed disabled:opacity-45 ${
                  equipped
                    ? "bg-emerald-100 text-emerald-800"
                    : isOwned
                      ? "bg-[#143b2f] text-white"
                      : item.currency === "recyclingPoints"
                        ? "bg-emerald-700 text-white"
                        : "bg-violet-700 text-white"
                }`}
              >
                {equipped ? (
                  <span className="inline-flex items-center gap-1">
                    <Check className="h-3 w-3" />
                    Equipped
                  </span>
                ) : isOwned ? (
                  "Equip"
                ) : hasEnoughCurrency ? (
                  "Buy"
                ) : (
                  `Need more ${currencyLabel}`
                )}
              </button>
            </article>
          );
        })}
      </div>

      {message && (
        <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2 text-center text-[10px] text-emerald-800">
          {message}
        </p>
      )}
    </div>
  );
}
