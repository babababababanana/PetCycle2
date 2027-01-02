"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, Cat, Dog } from "lucide-react";
import PetGame from "@/components/dashboard/Pet Character/PetGame";
import { usePetCycleStore } from "@/lib/store";
import type { PetSpecies } from "@/lib/types";

interface PetProfile {
  name: string;
  species: PetSpecies;
}

interface PetAppProps {
  onExitGame: () => void;
  isCompanionFollowing: boolean;
  onEnableCompanion: (profile: PetProfile) => void;
  onDisableCompanion: () => void;
}

const PET_PROFILE_STORAGE_KEY = "petcycle_pet_profile_v1";
const PET_TUTORIAL_STORAGE_KEY = "petcycle_pet_tutorial_seen_v1";
const MAX_PET_NAME_LENGTH = 24;

function isPetProfile(value: unknown): value is PetProfile {
  if (!value || typeof value !== "object") return false;
  const profile = value as Record<string, unknown>;
  return (
    typeof profile.name === "string" &&
    profile.name.trim().length > 0 &&
    profile.name.length <= MAX_PET_NAME_LENGTH &&
    (profile.species === "cat" || profile.species === "dog")
  );
}

export default function PetApp({
  onExitGame,
  isCompanionFollowing,
  onEnableCompanion,
  onDisableCompanion,
}: PetAppProps) {
  const {
    currentUser,
    petGame,
    petGameReady,
    petGameError,
    feedPet,
    playWithPet,
    earnPetAdCredit,
    convertToPetFood,
    purchasePetFood,
    purchasePetFoodPack,
    purchasePetStoreItem,
    equipPetStoreItem,
    placePetFurniture,
    setPetColor,
  } = usePetCycleStore();
  const userId = currentUser?.id ?? "guest";
  const [loadedProfile, setLoadedProfile] = useState<{
    userId: string;
    profile: PetProfile | null;
  } | null>(null);
  const [tutorialState, setTutorialState] = useState<{
    userId: string;
    visible: boolean;
  } | null>(null);
  const [petName, setPetName] = useState("");
  const [species, setSpecies] = useState<PetSpecies>("cat");
  const [setupError, setSetupError] = useState<string | null>(null);
  const [tutorialError, setTutorialError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let profile: PetProfile | null = null;
    let errorMessage: string | null = null;
    let tutorialVisible = false;
    let tutorialErrorMessage: string | null = null;

    try {
      const saved = localStorage.getItem(`${PET_PROFILE_STORAGE_KEY}_${userId}`);
      if (saved !== null) {
        const parsed: unknown = JSON.parse(saved);
        if (!isPetProfile(parsed)) {
          throw new Error("Saved pet profile has an invalid format.");
        }
        profile = { name: parsed.name.trim(), species: parsed.species };
      }
    } catch (error) {
      console.error("Could not load pet profile:", error);
      errorMessage =
        "Your saved pet details could not be loaded. Please choose them again.";
    }

    if (profile) {
      try {
        tutorialVisible =
          localStorage.getItem(`${PET_TUTORIAL_STORAGE_KEY}_${userId}`) !== "true";
      } catch (error) {
        console.error("Could not load pet tutorial status:", error);
        tutorialVisible = true;
        tutorialErrorMessage =
          "Tutorial status could not be loaded. It may appear again next time.";
      }
    }

    queueMicrotask(() => {
      if (!active) return;
      setLoadedProfile({ userId, profile });
      setSetupError(errorMessage);
      setTutorialState({ userId, visible: tutorialVisible });
      setTutorialError(tutorialErrorMessage);
    });

    return () => {
      active = false;
    };
  }, [userId]);

  const handleSetup = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = petName.trim();
    if (!name || name.length > MAX_PET_NAME_LENGTH) {
      setSetupError(`Enter a name between 1 and ${MAX_PET_NAME_LENGTH} characters.`);
      return;
    }

    const profile = { name, species };
    try {
      localStorage.setItem(
        `${PET_PROFILE_STORAGE_KEY}_${userId}`,
        JSON.stringify(profile)
      );
    } catch (error) {
      console.error("Could not save pet profile:", error);
      setSetupError("Your pet details could not be saved on this device.");
      return;
    }

    setSetupError(null);
    setLoadedProfile({ userId, profile });
    setTutorialState({ userId, visible: true });
    setTutorialError(null);
  };

  const finishTutorial = () => {
    try {
      localStorage.setItem(`${PET_TUTORIAL_STORAGE_KEY}_${userId}`, "true");
    } catch (error) {
      console.error("Could not save pet tutorial status:", error);
      setTutorialError(
        "Tutorial completion could not be saved. You can continue anyway; it may appear again next time."
      );
      return;
    }

    setTutorialState({ userId, visible: false });
    setTutorialError(null);
  };

  const continueWithoutSavingTutorial = () => {
    setTutorialState({ userId, visible: false });
    setTutorialError(null);
  };

  if (loadedProfile?.userId !== userId) {
    return (
      <main className="flex min-h-0 flex-1 items-center justify-center bg-slate-900 text-white">
        <p role="status">Loading your pet...</p>
      </main>
    );
  }

  if (loadedProfile.profile) {
    const showTutorial =
      tutorialState?.userId === userId && tutorialState.visible;

    return (
      <>
        <PetGame
          name={loadedProfile.profile.name}
          species={loadedProfile.profile.species}
          isCompanionFollowing={isCompanionFollowing}
          isLoggedIn={currentUser?.role === "user"}
          isLoading={!petGameReady}
          progress={petGame}
          saveError={petGameError}
          onExitGame={onExitGame}
          onFeed={feedPet}
          onPlay={playWithPet}
          onEarnAdCredit={earnPetAdCredit}
          onConvertToPetFood={convertToPetFood}
          onPurchasePetFood={purchasePetFood}
          onPurchasePetFoodPack={purchasePetFoodPack}
          onPurchaseStoreItem={purchasePetStoreItem}
          onEquipStoreItem={equipPetStoreItem}
          onPlaceFurniture={placePetFurniture}
          onSetPetColor={setPetColor}
          onDisableCompanion={onDisableCompanion}
          onEnableCompanion={() => {
            if (loadedProfile.profile) {
              onEnableCompanion(loadedProfile.profile);
            }
          }}
        />
        {showTutorial && (
          <div className="absolute inset-0 z-[80] flex items-center justify-center bg-slate-950/75 p-4">
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="pet-tutorial-title"
              className="pet-game-panel-enter max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-y-auto rounded-3xl bg-white p-5 text-slate-800 shadow-2xl sm:p-6"
            >
              <div className="mb-4 text-center">
                <span className="text-3xl" aria-hidden="true">🐾</span>
                <h1
                  id="pet-tutorial-title"
                  className="mt-2 text-xl font-extrabold text-slate-900"
                >
                  A quick guide to {loadedProfile.profile.name}&apos;s room
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Here are a few tips to get you started.
                </p>
              </div>

              <ol className="space-y-3">
                <li className="flex gap-3 rounded-2xl bg-emerald-50 p-3">
                  <span className="text-xl" aria-hidden="true">🥣</span>
                  <p className="text-sm leading-relaxed text-slate-700">
                    <strong>Feed your pet:</strong> drag food from the tray to their mouth.
                  </p>
                </li>
                <li className="flex gap-3 rounded-2xl bg-amber-50 p-3">
                  <span className="text-xl" aria-hidden="true">💚</span>
                  <p className="text-sm leading-relaxed text-slate-700">
                    <strong>Pet and play:</strong> gently pet them or open the outside door to choose a toy and play.
                  </p>
                </li>
                <li className="flex gap-3 rounded-2xl bg-sky-50 p-3">
                  <span className="text-xl" aria-hidden="true">♻️</span>
                  <p className="text-sm leading-relaxed text-slate-700">
                    <strong>Earn and customize:</strong> recycle for points, then use the shop and wardrobe for food and decorations.
                  </p>
                </li>
              </ol>

              {tutorialError && (
                <p role="alert" className="mt-4 text-sm text-rose-700">
                  {tutorialError}
                </p>
              )}

              <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                {tutorialError && (
                  <button
                    type="button"
                    onClick={continueWithoutSavingTutorial}
                    className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Continue anyway
                  </button>
                )}
                <button
                  type="button"
                  onClick={finishTutorial}
                  className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800"
                >
                  Start playing
                </button>
              </div>
            </section>
          </div>
        )}
      </>
    );
  }

  return (
    <main className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto bg-slate-900 p-4 text-slate-800">
      <section className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onExitGame}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <span className="text-3xl" aria-hidden="true">🐾</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Meet your new pet</h1>
          <p className="mt-2 text-sm text-slate-500">
            Choose a companion and give them a name before you start.
          </p>
        </div>

        <form onSubmit={handleSetup} className="space-y-5">
          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-slate-700">
              Choose your pet
            </legend>
            <div className="grid grid-cols-2 gap-3">
              {([
                { value: "cat", label: "Cat", Icon: Cat },
                { value: "dog", label: "Dog", Icon: Dog },
              ] as const).map(({ value, label, Icon }) => (
                <label
                  key={value}
                  className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 p-4 transition ${
                    species === value
                      ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                      : "border-slate-200 text-slate-600 hover:border-emerald-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="species"
                    value={value}
                    checked={species === value}
                    onChange={() => setSpecies(value)}
                    className="sr-only"
                  />
                  <Icon className="h-8 w-8" aria-hidden="true" />
                  <span className="font-semibold">{label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label
              htmlFor="pet-name"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Pet name
            </label>
            <input
              id="pet-name"
              type="text"
              value={petName}
              onChange={(event) => setPetName(event.target.value)}
              maxLength={MAX_PET_NAME_LENGTH}
              required
              autoFocus
              placeholder="Type a name"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          {setupError && (
            <p role="alert" className="text-sm font-medium text-rose-700">
              {setupError}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-emerald-600 px-4 py-3 font-bold text-white transition hover:bg-emerald-700"
          >
            Start with my pet
          </button>
        </form>
      </section>
    </main>
  );
}
