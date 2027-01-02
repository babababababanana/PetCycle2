// src/components/PetCustomizer.tsx
import React from "react";
import { PET_PRESETS } from "./petpreset";
import {
  AccessoryStyle,
  EarStyle,
  PetAnimation,
  PetConfig,
  PetExpression,
  PetSpecies,
  PetStage,
  TailStyle,
} from "./pet";

interface PetCustomizerProps {
  config: PetConfig;
  onChange: (next: PetConfig) => void;
  foodActive: boolean;
  onToggleFood: () => void;
}

export const PetCustomizer: React.FC<PetCustomizerProps> = ({
  config,
  onChange,
  foodActive,
  onToggleFood,
}) => {
  const filteredPresets = PET_PRESETS.filter(
    (p) => p.species === config.species
  );

  const selectSpecies = (species: PetSpecies) => {
    const first = PET_PRESETS.find((p) => p.species === species)!;
    onChange({
      ...config,
      species,
      stage: "adult",
      patternId: first.id,
      palette: { ...first.palette },
      ears: first.defaultEars,
      tail: first.defaultTail,
    });
  };

  const applyPreset = (presetId: string) => {
    const preset = PET_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    onChange({
      ...config,
      patternId: preset.id,
      palette: { ...preset.palette },
      ears: preset.defaultEars,
      tail: preset.defaultTail,
    });
  };

  const updateColor = (key: keyof PetConfig["palette"], value: string) => {
    onChange({
      ...config,
      palette: { ...config.palette, [key]: value },
    });
  };

  const animations: PetAnimation[] = ["idle", "walk", "eat", "pet", "sleep"];
  const stages: PetStage[] = ["baby", "adult", "resting"];
  const expressions: PetExpression[] = ["cute", "happy", "grumpy", "shy"];

  return (
    <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap gap-2">
        {(["dog", "cat"] as PetSpecies[]).map((sp) => (
          <button
            key={sp}
            onClick={() => selectSpecies(sp)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize ${
              config.species === sp
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            {sp}
          </button>
        ))}

        {stages.map((st) => (
          <button
            key={st}
            onClick={() => onChange({ ...config, stage: st })}
            className={`px-3 py-2 rounded-xl text-sm capitalize ${
              config.stage === st
                ? "bg-indigo-600 text-white"
                : "bg-indigo-50 text-indigo-700"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
          Animations
        </p>
        <div className="grid grid-cols-5 gap-2">
          {animations.map((anim) => (
            <button
              key={anim}
              onClick={() => onChange({ ...config, animation: anim })}
              className={`py-2 rounded-xl text-sm font-medium capitalize ${
                config.animation === anim
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              {anim}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={onToggleFood}
        className={`w-full py-2 rounded-xl text-sm font-semibold border ${
          foodActive
            ? "border-amber-500 bg-amber-50 text-amber-900"
            : "border-slate-300 bg-slate-50 text-slate-800"
        }`}
      >
        {foodActive ? "Hide Draggable Food" : "Spawn Draggable Food"}
      </button>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
          Sample Fur Patterns
        </p>
        <div className="grid grid-cols-2 gap-2">
          {filteredPresets.map((preset) => (
            <button
              key={preset.id}
              onClick={() => applyPreset(preset.id)}
              className={`px-3 py-2 rounded-xl text-left text-sm border ${
                config.patternId === preset.id
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-slate-50 text-slate-800"
              }`}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="text-xs font-medium text-slate-600">
          Ears
          <select
            value={config.ears}
            onChange={(e) =>
              onChange({ ...config, ears: e.target.value as EarStyle })
            }
            className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm text-slate-900"
          >
            <option value="floppy">Floppy</option>
            <option value="pointed">Pointed</option>
            <option value="cat">Cat</option>
          </select>
        </label>

        <label className="text-xs font-medium text-slate-600">
          Tail
          <select
            value={config.tail}
            onChange={(e) =>
              onChange({ ...config, tail: e.target.value as TailStyle })
            }
            className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm text-slate-900"
          >
            <option value="wag">Wag</option>
            <option value="curled">Curled</option>
            <option value="plume">Plume</option>
          </select>
        </label>

        <label className="text-xs font-medium text-slate-600">
          Accessory
          <select
            value={config.accessory}
            onChange={(e) =>
              onChange({
                ...config,
                accessory: e.target.value as AccessoryStyle,
              })
            }
            className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm text-slate-900"
          >
            <option value="none">None</option>
            <option value="propeller">Propeller Hat</option>
          </select>
        </label>

        <label className="text-xs font-medium text-slate-600">
          Expression
          <select
            value={config.expression}
            onChange={(e) =>
              onChange({
                ...config,
                expression: e.target.value as PetExpression,
              })
            }
            className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm text-slate-900"
          >
            {expressions.map((ex) => (
              <option key={ex} value={ex} className="capitalize">
                {ex}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
          Colors
        </p>
        <div className="grid grid-cols-3 gap-3">
          {(
            [
              ["primary", "Fur"],
              ["secondary", "Spots"],
              ["belly", "Belly"],
              ["ear", "Ears"],
              ["accent", "Cheeks"],
              ["outline", "Outline"],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex items-center justify-between rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700"
            >
              <span>{label}</span>
              <input
                type="color"
                value={config.palette[key]}
                onChange={(e) => updateColor(key, e.target.value)}
                className="h-6 w-8 cursor-pointer border-0 bg-transparent"
              />
            </label>
          ))}
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={config.showOutline}
          onChange={(e) =>
            onChange({ ...config, showOutline: e.target.checked })
          }
        />
        Show Outlines
      </label>
    </div>
  );
};