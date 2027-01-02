"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  PointerEvent as ReactPointerEvent,
  RefObject,
} from "react";
import PetSprite from "@/components/dashboard/Pet Character/PetSprite";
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
  const walkingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const actionCallback = useRef(onActionMessage);
  const displayPosition = isResting ? { x: 50, y: 3 } : position;
  const displayFacing = isResting ? "right" : facing;

  const startWalking = useCallback(() => {
    setIsRunning(true);
    if (walkingTimeout.current) clearTimeout(walkingTimeout.current);
    walkingTimeout.current = setTimeout(() => setIsRunning(false), 2400);
  }, []);

  useEffect(() => {
    actionCallback.current = onActionMessage;
  }, [onActionMessage]);

  useEffect(
    () => () => {
      if (walkingTimeout.current) clearTimeout(walkingTimeout.current);
    },
    []
  );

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
      startWalking();
      actionCallback.current(`${name} wanders around the room.`);
      wanderTimeout = setTimeout(wander, 3200 + Math.random() * 3200);
    };

    wanderTimeout = setTimeout(wander, 1800);
    return () => clearTimeout(wanderTimeout);
  }, [name, destinationX, isResting, isBeingPetted, startWalking]);

  useEffect(() => {
    const movementTimeout = setTimeout(() => {
      if (destinationX === null) {
        if (walkingTimeout.current) clearTimeout(walkingTimeout.current);
        setIsRunning(false);
        return;
      }

      setFacing(destinationX < currentX.current ? "left" : "right");
      currentX.current = destinationX;
      setPosition({ x: destinationX, y: 3 });
      startWalking();
    }, 0);

    return () => clearTimeout(movementTimeout);
  }, [destinationX, startWalking]);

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
      <PetSprite
        name={name}
        species={species}
        color={color}
        mood={mood}
        condition={condition}
        reaction={reaction}
        accessoryIcon={accessoryIcon}
        isWalking={isRunning && !isResting && !isBeingPetted}
        mouthRef={mouthRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      />
    </div>
  );
}
