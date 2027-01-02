"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw, Sparkles } from "lucide-react";
import {
  MOUTH_ANCHOR,
  MOUTH_PROXIMITY_RADIUS,
  PetCanvas,
} from "@/components/dashboard/Pet Character/Pet Designs/petcanvas";
import { PetCustomizer } from "@/components/dashboard/Pet Character/Pet Designs/petcustomizer";
import { PET_PRESETS } from "@/components/dashboard/Pet Character/Pet Designs/petpreset";
import type {
  FoodInteractionState,
  PetConfig,
} from "@/components/dashboard/Pet Character/Pet Designs/pet";

const TREAT_START = { x: 295, y: 235 };

function createInitialConfig(): PetConfig {
  const preset = PET_PRESETS[0];

  return {
    species: preset.species,
    stage: "adult",
    animation: "idle",
    expression: "cute",
    patternId: preset.id,
    palette: { ...preset.palette },
    ears: preset.defaultEars,
    tail: preset.defaultTail,
    accessory: "none",
    showOutline: true,
  };
}

function createInitialFood(): FoodInteractionState {
  return {
    active: true,
    x: TREAT_START.x,
    y: TREAT_START.y,
    isNearMouth: false,
    isMunching: false,
  };
}

export default function PetPreviewPage() {
  const [config, setConfig] = useState<PetConfig>(createInitialConfig);
  const [food, setFood] = useState<FoodInteractionState>(createInitialFood);
  const munchTimeoutRef = useRef<number | null>(null);
  const selectedPreset = PET_PRESETS.find((preset) => preset.id === config.patternId);

  useEffect(() => {
    return () => {
      if (munchTimeoutRef.current !== null) {
        window.clearTimeout(munchTimeoutRef.current);
      }
    };
  }, []);

  const handleFoodStart = (x: number, y: number) => {
    const distance = Math.hypot(x - MOUTH_ANCHOR.x, y - MOUTH_ANCHOR.y);
    setFood((previous) => ({
      ...previous,
      active: true,
      x,
      y,
      isNearMouth: distance <= MOUTH_PROXIMITY_RADIUS,
      isMunching: false,
    }));
  };

  const handleFoodMove = (x: number, y: number) => {
    const distance = Math.hypot(x - MOUTH_ANCHOR.x, y - MOUTH_ANCHOR.y);
    setFood((previous) => ({
      ...previous,
      x,
      y,
      isNearMouth: distance <= MOUTH_PROXIMITY_RADIUS,
    }));
  };

  const handleFoodDrop = (x: number, y: number) => {
    const distance = Math.hypot(x - MOUTH_ANCHOR.x, y - MOUTH_ANCHOR.y);
    if (distance > MOUTH_PROXIMITY_RADIUS) {
      setFood((previous) => ({ ...previous, x, y, isNearMouth: false }));
      return;
    }

    if (munchTimeoutRef.current !== null) {
      window.clearTimeout(munchTimeoutRef.current);
    }

    setFood({
      active: false,
      x: MOUTH_ANCHOR.x,
      y: MOUTH_ANCHOR.y,
      isNearMouth: false,
      isMunching: true,
    });

    munchTimeoutRef.current = window.setTimeout(() => {
      setFood(createInitialFood());
      munchTimeoutRef.current = null;
    }, 1100);
  };

  const toggleFood = () => {
    if (munchTimeoutRef.current !== null) {
      window.clearTimeout(munchTimeoutRef.current);
      munchTimeoutRef.current = null;
    }
    setFood((previous) => ({
      active: !previous.active,
      x: TREAT_START.x,
      y: TREAT_START.y,
      isNearMouth: false,
      isMunching: false,
    }));
  };

  const resetPreview = () => {
    if (munchTimeoutRef.current !== null) {
      window.clearTimeout(munchTimeoutRef.current);
      munchTimeoutRef.current = null;
    }
    setConfig(createInitialConfig());
    setFood(createInitialFood());
  };

  const interactionStatus = food.isMunching
    ? "Munching..."
    : food.isNearMouth
      ? "Drop to feed!"
      : food.active
        ? "Drag the treat toward the mouth"
        : "Treat delivered";

  return (
    <main className="min-h-screen bg-[#f5f4ed] text-[#173b2f]">
      <header className="border-b border-[#d8dfd7] bg-white/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#315947] hover:text-[#a32801]">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            PetCycle home
          </Link>
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#64806d]">
            Character preview
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#a32801]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Pet character lab
            </p>
            <h1 className="text-3xl font-extrabold text-[#173b2f] sm:text-4xl">
              Meet the new companions
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#567060]">
              Explore the character artwork, fur presets, poses, and color options before it is connected to the app.
            </p>
          </div>
          <button
            type="button"
            onClick={resetPreview}
            className="inline-flex items-center gap-2 rounded-lg border border-[#cbd8ce] bg-white px-3 py-2 text-sm font-semibold text-[#315947] transition hover:border-[#315947]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset preview
          </button>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)]">
          <section className="min-w-0 border-t-2 border-[#00a56a] bg-white p-4 sm:p-6" aria-labelledby="live-preview-heading">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 id="live-preview-heading" className="text-lg font-bold text-[#173b2f]">Live character</h2>
                <p className="mt-1 text-sm text-[#64806d]">{selectedPreset?.name ?? "Custom companion"}</p>
              </div>
              <span className="rounded-full bg-[#e6f4eb] px-3 py-1 text-xs font-bold capitalize text-[#267044]">
                {config.species} · {config.stage} · {config.animation}
              </span>
            </div>
            <p className="mb-2 min-h-5 text-sm font-semibold text-[#567060]" aria-live="polite">
              {interactionStatus}
            </p>
            <PetCanvas
              config={config}
              food={food}
              onFoodStart={handleFoodStart}
              onFoodMove={handleFoodMove}
              onFoodDrop={handleFoodDrop}
            />
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#e4e9e3] pt-4 text-xs text-[#567060] sm:grid-cols-4">
              <div><span className="block font-semibold text-[#173b2f]">Pattern</span>{selectedPreset?.patternKey ?? "custom"}</div>
              <div><span className="block font-semibold text-[#173b2f]">Ears</span><span className="capitalize">{config.ears}</span></div>
              <div><span className="block font-semibold text-[#173b2f]">Tail</span><span className="capitalize">{config.tail}</span></div>
              <div><span className="block font-semibold text-[#173b2f]">Expression</span><span className="capitalize">{config.expression}</span></div>
            </div>
          </section>

          <section className="min-w-0" aria-labelledby="customize-heading">
            <div className="mb-3">
              <h2 id="customize-heading" className="text-lg font-bold text-[#173b2f]">Character controls</h2>
              <p className="mt-1 text-sm text-[#64806d]">Changes update the preview immediately.</p>
            </div>
            <PetCustomizer
              config={config}
              onChange={setConfig}
              foodActive={food.active}
              onToggleFood={toggleFood}
            />
          </section>
        </div>
      </div>
    </main>
  );
}