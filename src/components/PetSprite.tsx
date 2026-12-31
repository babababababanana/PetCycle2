"use client";

import type { RefObject } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { PawPrint } from "lucide-react";
import { PET_LOW_MOOD_THRESHOLD } from "@/lib/pet-game";
import type {
  PetColorOption,
  PetCondition,
  PetSpecies,
} from "@/lib/types";

interface PetSpriteProps {
  name: string;
  species: PetSpecies;
  color: PetColorOption;
  mood: number;
  condition: PetCondition;
  reaction: string;
  accessoryIcon: string | null;
  isWalking?: boolean;
  compact?: boolean;
  facing?: "left" | "right" | "down";
  mouthRef?: RefObject<HTMLDivElement | null>;
  onPointerDown?: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerMove?: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerUp?: () => void;
}

export default function PetSprite({
  name,
  species,
  color,
  mood,
  condition,
  reaction,
  accessoryIcon,
  isWalking = false,
  compact = false,
  facing = "right",
  mouthRef,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: PetSpriteProps) {
  const face = (
    <div
      role="img"
      aria-label={`${name}, your virtual ${species}.`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={`relative flex ${
        compact ? "h-32 w-32" : "h-32 w-32 sm:h-36 sm:w-36 md:h-40 md:w-40"
      } touch-none select-none items-center justify-center rounded-full shadow-[0_14px_40px_rgba(0,0,0,0.18)] ${
        isWalking ? "pet-character-hop" : ""
      }`}
      style={{ backgroundImage: color.gradient }}
    >
      {accessoryIcon && (
        <span className="absolute -top-5 z-20 text-3xl" aria-hidden="true">
          {accessoryIcon}
        </span>
      )}
      {species === "cat" ? (
        <>
          <span
            className="absolute -top-5 left-7 z-0 h-12 w-10 -rotate-12"
            style={{
              backgroundImage: color.gradient,
              clipPath: "polygon(50% 0, 0 100%, 100% 100%)",
            }}
          >
            <span className="absolute inset-x-2 bottom-1 top-3 bg-rose-300/70" />
          </span>
          <span
            className="absolute -top-5 right-7 z-0 h-12 w-10 rotate-12"
            style={{
              backgroundImage: color.gradient,
              clipPath: "polygon(50% 0, 0 100%, 100% 100%)",
            }}
          >
            <span className="absolute inset-x-2 bottom-1 top-3 bg-rose-300/70" />
          </span>
        </>
      ) : (
        <>
          <span
            className="absolute -left-1 top-5 z-0 h-14 w-9 -rotate-12 rounded-[45%_45%_65%_55%]"
            style={{ backgroundImage: color.gradient }}
          />
          <span
            className="absolute -right-1 top-5 z-0 h-14 w-9 rotate-12 rounded-[45%_45%_55%_65%]"
            style={{ backgroundImage: color.gradient }}
          />
        </>
      )}
      {mood < PET_LOW_MOOD_THRESHOLD && (
        <span
          className="absolute -top-10 z-20 text-2xl"
          aria-label="Low mood"
          title="Low mood"
        >
          💧
        </span>
      )}
      {condition !== "healthy" && (
        <span
          className="absolute -top-12 z-20 text-3xl"
          aria-label={condition === "sick" ? "Pet is sick" : "Pet is starving"}
          title={condition === "sick" ? "Feeling sick" : "Very hungry"}
        >
          {condition === "sick" ? "🤒" : "🥺"}
        </span>
      )}
      <span className="absolute left-8 top-[3.55rem] z-10 h-3 w-2.5 rounded-full bg-[#143b2f]" />
      <span className="absolute right-8 top-[3.55rem] z-10 h-3 w-2.5 rounded-full bg-[#143b2f]" />
      <span
        className="absolute left-[2.6rem] top-[4.9rem] z-10 h-2 w-3 rounded-full"
        style={{ backgroundColor: color.blush }}
      />
      <span
        className="absolute right-[2.6rem] top-[4.9rem] z-10 h-2 w-3 rounded-full"
        style={{ backgroundColor: color.blush }}
      />
      <span
        ref={mouthRef}
        className="absolute top-[4.75rem] z-10 flex h-8 w-12 items-center justify-center"
        aria-label={mouthRef ? "Pet's mouth; drop food here" : undefined}
      >
        <span className="absolute top-0 h-2 w-2 rotate-45 rounded-sm bg-rose-400" />
        <span
          className={`absolute top-1.5 h-3 w-5 rounded-b-full border-b-[2.5px] border-[#143b2f] ${
            mood < PET_LOW_MOOD_THRESHOLD ? "rotate-180" : ""
          }`}
        />
      </span>
      {mood >= PET_LOW_MOOD_THRESHOLD && (
        <PawPrint className="absolute bottom-3 right-4 z-10 h-5 w-5 rotate-12 text-[#143b2f]/25" />
      )}
      {reaction && (
        <span
          className="pointer-events-none absolute -top-10 z-30 animate-bounce text-3xl"
          aria-hidden="true"
        >
          {reaction}
        </span>
      )}
    </div>
  );

  if (!compact) return face;

  return (
    <div className="relative h-12 w-12 overflow-visible">
      <div
        className="absolute left-1/2 top-1/2"
        style={{
          transform: `translate(-50%, -50%) scale(0.375) ${
            facing === "left"
              ? "scaleX(-1)"
              : facing === "down"
                ? "rotate(180deg)"
                : ""
          }`,
          transformOrigin: "center",
        }}
      >
        {face}
      </div>
    </div>
  );
}
