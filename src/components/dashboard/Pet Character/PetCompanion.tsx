"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import PetSprite from "@/components/dashboard/Pet Character/PetSprite";
import { PET_COLORS, PET_STORE_ITEMS } from "@/lib/pet-game";
import type { PetGameProgress, PetSpecies } from "@/lib/types";

interface PetCompanionProps {
  name: string;
  species: PetSpecies;
  progress: PetGameProgress;
}

type Surface = "bottom" | "left" | "right" | "top" | "falling" | "dragging";

interface CompanionPosition {
  x: number;
  y: number;
  surface: Surface;
}

interface CompanionBounds {
  width: number;
  height: number;
}

const COMPANION_SIZE = 48;
const HORIZONTAL_MARGIN = COMPANION_SIZE / 2 + 6;
const TOP_MARGIN = COMPANION_SIZE / 2 + 20;
const WALK_STEP = 0.1;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function bottomPosition(bounds: CompanionBounds): number {
  if (!bounds.height) return 0.95;
  return 1 - COMPANION_SIZE / 2 / bounds.height;
}

function horizontalInset(bounds: CompanionBounds): number {
  return bounds.width ? HORIZONTAL_MARGIN / bounds.width : 0.07;
}

function topInset(bounds: CompanionBounds): number {
  return bounds.height ? TOP_MARGIN / bounds.height : 0.07;
}

export default function PetCompanion({
  name,
  species,
  progress,
}: PetCompanionProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pointerId = useRef<number | null>(null);
  const movementDirection = useRef(1);
  const fallVelocity = useRef(0);
  const bubbleTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [bounds, setBounds] = useState<CompanionBounds>({
    width: 0,
    height: 0,
  });
  const [position, setPosition] = useState<CompanionPosition>({
    x: 0.5,
    y: 0.95,
    surface: "bottom",
  });
  const [isDragging, setIsDragging] = useState(false);
  const [vocalization, setVocalization] = useState("");
  const [facing, setFacing] = useState<"left" | "right" | "down">("right");
  const positionRef = useRef(position);
  const color =
    PET_COLORS.find((option) => option.id === progress.petColor) ?? PET_COLORS[0];
  const accessoryIcon =
    PET_STORE_ITEMS.find((item) => item.id === progress.equippedAccessoryId)
      ?.icon ?? null;

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const observer = new ResizeObserver(([entry]) => {
      setBounds({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      });
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isDragging || position.surface === "falling") return;

    const interval = setInterval(() => {
      const current = positionRef.current;
      const bottomY = bottomPosition(bounds);
      const xInset = horizontalInset(bounds);
      const yInset = topInset(bounds);
      const rightX = 1 - xInset;
      let nextPosition: CompanionPosition;

      if (current.surface === "bottom") {
        const nextX = current.x + movementDirection.current * WALK_STEP;
        if (nextX >= rightX) {
          movementDirection.current = -1;
          setFacing("left");
          nextPosition = {
            x: rightX,
            y: bottomY,
            surface: "right",
          };
        } else if (nextX <= xInset) {
          movementDirection.current = -1;
          setFacing("right");
          nextPosition = {
            x: xInset,
            y: bottomY,
            surface: "left",
          };
        } else {
          setFacing(movementDirection.current < 0 ? "left" : "right");
          nextPosition = { ...current, x: nextX, y: bottomY };
        }
      } else if (current.surface === "top") {
        const nextX = current.x + movementDirection.current * WALK_STEP;
        if (nextX >= rightX) {
          movementDirection.current = 1;
          setFacing("left");
          nextPosition = {
            x: rightX,
            y: yInset,
            surface: "right",
          };
        } else if (nextX <= xInset) {
          movementDirection.current = 1;
          setFacing("right");
          nextPosition = {
            x: xInset,
            y: yInset,
            surface: "left",
          };
        } else {
          setFacing("down");
          nextPosition = { ...current, x: nextX, y: yInset };
        }
      } else {
        const nextY = current.y + movementDirection.current * WALK_STEP;
        if (nextY <= yInset) {
          movementDirection.current = current.surface === "left" ? 1 : -1;
          setFacing("down");
          nextPosition = {
            x: current.surface === "left" ? xInset : rightX,
            y: yInset,
            surface: "top",
          };
        } else if (nextY >= bottomY) {
          movementDirection.current = current.surface === "left" ? 1 : -1;
          setFacing(current.surface === "left" ? "right" : "left");
          nextPosition = {
            ...current,
            y: bottomY,
            surface: "bottom",
          };
        } else {
          nextPosition = { ...current, y: nextY };
        }
      }

      positionRef.current = nextPosition;
      setPosition(nextPosition);
    }, 1400);

    return () => clearInterval(interval);
  }, [bounds, isDragging, position.surface]);

  useEffect(() => {
    if (isDragging || position.surface !== "falling" || !bounds.height) return;

    let frameId = 0;
    let previousTime = 0;
    const fall = (time: number) => {
      if (!previousTime) previousTime = time;
      const elapsed = Math.min((time - previousTime) / 1000, 0.04);
      previousTime = time;
      fallVelocity.current += 900 * elapsed;

      const current = positionRef.current;
      const nextY =
        current.y + (fallVelocity.current * elapsed) / bounds.height;
      const bottomY = bottomPosition(bounds);
      const nextPosition =
        nextY >= bottomY
          ? { ...current, y: bottomY, surface: "bottom" as const }
          : { ...current, y: nextY };
      if (nextY >= bottomY) {
        fallVelocity.current = 0;
        movementDirection.current = current.x < 0.5 ? 1 : -1;
        setFacing(current.x < 0.5 ? "right" : "left");
      }
      positionRef.current = nextPosition;
      setPosition(nextPosition);
      frameId = requestAnimationFrame(fall);
    };

    frameId = requestAnimationFrame(fall);
    return () => cancelAnimationFrame(frameId);
  }, [bounds, isDragging, position.surface]);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const scheduleVocalization = () => {
      timeout = setTimeout(() => {
        if (Math.random() < 0.6) {
          setVocalization(species === "cat" ? "Meow!" : "Woof!");
          if (bubbleTimeout.current) clearTimeout(bubbleTimeout.current);
          bubbleTimeout.current = setTimeout(() => setVocalization(""), 2200);
        }
        scheduleVocalization();
      }, 14_000 + Math.random() * 18_000);
    };

    scheduleVocalization();
    return () => {
      clearTimeout(timeout);
      if (bubbleTimeout.current) clearTimeout(bubbleTimeout.current);
    };
  }, [species]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!stageRef.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointerId.current = event.pointerId;
    fallVelocity.current = 0;
    setIsDragging(true);
    const nextPosition = { ...positionRef.current, surface: "dragging" as const };
    positionRef.current = nextPosition;
    setPosition(nextPosition);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (pointerId.current !== event.pointerId || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const xInset = horizontalInset(bounds);
    const yInset = topInset(bounds);
    const nextPosition = {
      x: clamp((event.clientX - rect.left) / rect.width, xInset, 1 - xInset),
      y: clamp((event.clientY - rect.top) / rect.height, yInset, 1 - yInset),
      surface: "dragging",
    } as const;
    positionRef.current = nextPosition;
    setPosition(nextPosition);
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (pointerId.current !== event.pointerId || !stageRef.current) return;
    pointerId.current = null;
    setIsDragging(false);

    const rect = stageRef.current.getBoundingClientRect();
    const x = clamp(
      (event.clientX - rect.left) / rect.width,
      horizontalInset(bounds),
      1 - horizontalInset(bounds)
    );
    const y = clamp(
      (event.clientY - rect.top) / rect.height,
      topInset(bounds),
      bottomPosition(bounds)
    );
    const leftDistance = x * rect.width;
    const rightDistance = (1 - x) * rect.width;
    const topDistance = y * rect.height;
    const bottomDistance = (1 - y) * rect.height;
    const nearestEdge = Math.min(
      leftDistance,
      rightDistance,
      topDistance,
      bottomDistance
    );

    if (nearestEdge > 84) {
      fallVelocity.current = 0;
      const nextPosition = { x, y, surface: "falling" as const };
      positionRef.current = nextPosition;
      setPosition(nextPosition);
      return;
    }

    if (nearestEdge === topDistance) {
      movementDirection.current = x < 0.5 ? 1 : -1;
      setFacing("down");
      const nextPosition = {
        x,
        y: topInset(bounds),
        surface: "top",
      } as const;
      positionRef.current = nextPosition;
      setPosition(nextPosition);
    } else if (nearestEdge === leftDistance) {
      movementDirection.current = -1;
      setFacing("right");
      const nextPosition = {
        x: horizontalInset(bounds),
        y,
        surface: "left",
      } as const;
      positionRef.current = nextPosition;
      setPosition(nextPosition);
    } else if (nearestEdge === rightDistance) {
      movementDirection.current = -1;
      setFacing("left");
      const nextPosition = {
        x: 1 - horizontalInset(bounds),
        y,
        surface: "right",
      } as const;
      positionRef.current = nextPosition;
      setPosition(nextPosition);
    } else {
      movementDirection.current = x < 0.5 ? 1 : -1;
      setFacing(x < 0.5 ? "right" : "left");
      const nextPosition = {
        x,
        y: bottomPosition(bounds),
        surface: "bottom",
      } as const;
      positionRef.current = nextPosition;
      setPosition(nextPosition);
    }
  };

  const x = bounds.width
    ? clamp(position.x, horizontalInset(bounds), 1 - horizontalInset(bounds))
    : position.x;
  const y = bounds.height
    ? clamp(position.y, topInset(bounds), bottomPosition(bounds))
    : position.y;

  return (
    <div
      ref={stageRef}
      className="pointer-events-none absolute inset-0 z-[40] overflow-hidden"
      aria-label={`${name}'s companion stage`}
    >
      <div
        className={`absolute ${
          isDragging || position.surface === "falling"
            ? ""
            : "transition-[left,top] duration-1000 ease-in-out motion-reduce:transition-none"
        }`}
        style={{
          left: `${x * 100}%`,
          top: `${y * 100}%`,
          transform: "translate(-50%, -50%)",
        }}
      >
        {vocalization && (
          <span
            aria-live="polite"
            className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#143b2f] shadow"
          >
            {vocalization}
          </span>
        )}
        <button
          type="button"
          aria-label={`Drag ${name}, your ${species}, around the app`}
          title={`Drag ${name} to move them around the app`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`pointer-events-auto flex h-12 w-12 touch-none items-center justify-center rounded-full p-0 ${
            isDragging ? "scale-110" : ""
          }`}
        >
          <PetSprite
            name={name}
            species={species}
            color={color}
            mood={progress.happiness}
            condition={progress.petCondition}
            reaction=""
            accessoryIcon={accessoryIcon}
            isWalking={!isDragging && position.surface !== "falling"}
            facing={facing}
            compact
          />
        </button>
      </div>
    </div>
  );
}
