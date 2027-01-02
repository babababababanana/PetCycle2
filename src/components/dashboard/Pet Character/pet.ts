export type PetSpecies = "dog" | "cat";
export type PetStage = "baby" | "adult" | "loaf";
export type PetAnimation = "idle" | "walk" | "eat" | "pet";
export type PetExpression = "cute" | "happy" | "grumpy" | "shy";
export type EarStyle = "floppy" | "pointed" | "cat";
export type TailStyle = "curled" | "wag" | "plume" | "loaf";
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