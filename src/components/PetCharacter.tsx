"use client";

import { useEffect, useRef, useState } from "react";
import type {
  PointerEvent as ReactPointerEvent,
  RefObject,
} from "react";
import { PawPrint } from "lucide-react";
import { PET_LOW_MOOD_THRESHOLD } from "@/lib/pet-game";
import type {
  PetColorOption,
  PetCondition,
  PetSpecies,
} from "@/lib/types";

interface PetCharacterProps {
  name: string;
  species: PetSpecies;
  color: PetColorOption;
  mood: number;
  condition: PetCondition;
  reaction: string;
  destinationX: number | null;
  isResting: boolean;
  isBeingPetted: boolean;
  accessoryIcon: string | null;
  mouthRef: RefObject<HTMLDivElement | null>;
  onActionMessage: (message: string) => void;
  onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerUp: () => void;
}

export default function PetCharacter({
  name,
  species,
  color,
  mood,
  condition,
  reaction,
  destinationX,
  isResting,
  isBeingPetted,
  accessoryIcon,
  mouthRef,
  onActionMessage,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: PetCharacterProps) {
  const [position, setPosition] = useState({ x: 50, y: 3 });
  const [facing, setFacing] = useState<"left" | "right">("right");
  const [isRunning, setIsRunning] = useState(false);
  const currentX = useRef(50);
  const actionCallback = useRef(onActionMessage);
  const displayPosition = isResting ? { x: 50, y: 3 } : position;
  const displayFacing = isResting ? "right" : facing;

  useEffect(() => {
    actionCallback.current = onActionMessage;
  }, [onActionMessage]);

  useEffect(() => {
    if (destinationX !== null || isResting || isBeingPetted) {
      if (isResting) currentX.current = 50;
      return;
    }

    let wanderTimeout: ReturnType<typeof setTimeout>;

    const wander = () => {
      const nextX = 32 + Math.random() * 36;
      const nextY = 1 + Math.random() * 7;
      setFacing(nextX < currentX.current ? "left" : "right");
      currentX.current = nextX;
      setPosition({ x: nextX, y: nextY });
      actionCallback.current(`${name} wanders around the room.`);
      wanderTimeout = setTimeout(wander, 3200 + Math.random() * 3200);
    };

    wanderTimeout = setTimeout(wander, 1800);
    return () => clearTimeout(wanderTimeout);
  }, [name, destinationX, isResting, isBeingPetted]);

  useEffect(() => {
    let stopRunningTimeout: ReturnType<typeof setTimeout> | null = null;
    const movementTimeout = setTimeout(() => {
      if (destinationX === null) {
        setIsRunning(false);
        return;
      }

      setFacing(destinationX < currentX.current ? "left" : "right");
      currentX.current = destinationX;
      setPosition({ x: destinationX, y: 3 });
      setIsRunning(true);
      stopRunningTimeout = setTimeout(() => setIsRunning(false), 2400);
    }, 0);

    return () => {
      clearTimeout(movementTimeout);
      if (stopRunningTimeout) clearTimeout(stopRunningTimeout);
    };
  }, [destinationX]);

  useEffect(() => {
    let voiceTimeout: ReturnType<typeof setTimeout>;

    const scheduleVocalization = () => {
      voiceTimeout = setTimeout(() => {
        if (Math.random() < 0.55) {
          actionCallback.current(
            species === "dog"
              ? `${name} barks: woof!`
              : `${name} meows: meow!`
          );
        }
        scheduleVocalization();
      }, 12_000 + Math.random() * 20_000);
    };

    scheduleVocalization();
    return () => clearTimeout(voiceTimeout);
  }, [name, species]);

  return (
    <div
      className="absolute bottom-0 z-10 h-32 w-32 transition-[left,bottom] duration-[2400ms] ease-in-out sm:h-36 sm:w-36 md:h-40 md:w-40"
      style={{
        left: `clamp(165px, ${displayPosition.x}%, calc(100% - 165px))`,
        bottom: `${displayPosition.y}%`,
        transform: `translateX(-50%) scaleX(${displayFacing === "left" ? -1 : 1})`,
      }}
    >
      <div
        role="img"
        aria-label={`${name}, your virtual ${species}.`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={`relative flex h-32 w-32 touch-none select-none items-center justify-center rounded-full shadow-[0_14px_40px_rgba(0,0,0,0.18)] sm:h-36 sm:w-36 md:h-40 md:w-40 ${
          isRunning ? "animate-bounce" : ""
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
          aria-label="Pet's mouth; drop food here"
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
    </div>
  );
}
