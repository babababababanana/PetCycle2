// src/types/pet.ts
export type PetSpecies = "dog" | "cat";
export type PetStage = "baby" | "adult" | "resting";
export type PetAnimation = "idle" | "walk" | "eat" | "pet" | "sleep";
export type PetExpression = "cute" | "happy" | "grumpy" | "shy";
export type EarStyle = "floppy" | "pointed" | "cat";
export type TailStyle = "curled" | "wag" | "plume";
export type AccessoryStyle = "none" | "propeller";

export interface PetPalette {
  primary: string;
  secondary: string;
  belly: string;
  ear: string;
  accent: string;
  outline: string;
}

export interface FurPatternPreset {
  id: string;
  name: string;
  species: PetSpecies;
  patternKey:
    | "golden"
    | "dalmatian"
    | "stripe"
    | "doberman"
    | "tuxedo"
    | "tabby"
    | "calico"
    | "bicolor";
  palette: PetPalette;
  defaultEars: EarStyle;
  defaultTail: TailStyle;
}

export interface PetConfig {
  species: PetSpecies;
  stage: PetStage;
  animation: PetAnimation;
  expression: PetExpression;
  patternId: string;
  palette: PetPalette;
  ears: EarStyle;
  tail: TailStyle;
  accessory: AccessoryStyle;
  showOutline: boolean;
}

export interface FoodInteractionState {
  active: boolean;
  x: number; // viewBox 0..360
  y: number; // viewBox 0..360
  isNearMouth: boolean;
  isMunching: boolean;
}