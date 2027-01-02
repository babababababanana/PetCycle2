import React from "react";
import type { PetConfig } from "./pet";

interface PetCanvasProps {
  config: PetConfig;
}

export const PetCanvas: React.FC<PetCanvasProps> = ({ config }) => {
  const {
    species,
    stage,
    animation,
    expression,
    palette,
    ears,
    tail,
    accessory,
    showOutline,
  } = config;

  const isLoaf = species === "cat" && stage === "loaf";
  const scale = stage === "baby" ? 0.84 : 1;
  const stroke = showOutline ? palette.outline : "none";
  const strokeWidth = showOutline ? 4.5 : 0;

  return (
    <div className="relative flex items-center justify-center w-full h-[380px] rounded-3xl bg-gradient-to-b from-sky-100 to-indigo-100 overflow-hidden select-none">
      <style>{`
        @keyframes petIdle {
          0%, 100% { transform: translateY(0px) scaleY(1); }
          50% { transform: translateY(-5px) scaleY(1.025); }
        }
        @keyframes petWalk {
          0%, 100% { transform: translateY(0px) rotate(-1.5deg); }
          25% { transform: translateY(-9px) rotate(1.5deg); }
          50% { transform: translateY(0px) rotate(1.5deg); }
          75% { transform: translateY(-9px) rotate(-1.5deg); }
        }
        @keyframes petEat {
          0%, 100% { transform: translateY(8px) rotate(8deg); }
          50% { transform: translateY(15px) rotate(13deg); }
        }
        @keyframes petPet {
          0%, 100% { transform: translateY(0px) scale(1, 1); }
          50% { transform: translateY(4px) scale(1.06, 0.94); }
        }
        @keyframes legSwingA {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes legSwingB {
          0%, 100% { transform: translateY(-10px); }
          50% { transform: translateY(0px); }
        }
        @keyframes tailWag {
          0%, 100% { transform: rotate(-10deg); }
          50% { transform: rotate(14deg); }
        }
        @keyframes propSpin {
          0% { transform: scaleX(1); }
          50% { transform: scaleX(0.15); }
          100% { transform: scaleX(1); }
        }
        @keyframes floatHeart {
          0% { opacity: 0; transform: translateY(8px) scale(0.7); }
          40% { opacity: 1; }
          100% { opacity: 0; transform: translateY(-28px) scale(1.15); }
        }
        .anim-idle { animation: petIdle 2.2s ease-in-out infinite; }
        .anim-walk { animation: petWalk 0.65s ease-in-out infinite; }
        .anim-eat { animation: petEat 0.55s ease-in-out infinite; }
        .anim-pet { animation: petPet 0.8s ease-in-out infinite; }
        .leg-a { animation: legSwingA 0.65s ease-in-out infinite; }
        .leg-b { animation: legSwingB 0.65s ease-in-out infinite; }
        .tail-anim { transform-origin: 245px 255px; animation: tailWag 1.1s ease-in-out infinite; }
        .prop-anim { transform-box: fill-box; transform-origin: center; animation: propSpin 0.25s linear infinite; }
        .heart-anim { animation: floatHeart 1.3s ease-out infinite; }
      `}</style>

      <svg
        viewBox="0 0 360 360"
        className={`w-[320px] h-[320px] anim-${animation}`}
        style={{ transform: `scale(${scale})` }}
      >
        <defs>
          <clipPath id="bodyClip">
            {isLoaf ? (
              <rect x="92" y="196" width="176" height="92" rx="46" />
            ) : (
              <ellipse cx="180" cy="242" rx="74" ry="64" />
            )}
          </clipPath>
        </defs>

        {/* Ground Shadow */}
        <ellipse
          cx="180"
          cy="308"
          rx={animation === "walk" ? 66 : 78}
          ry="13"
          fill="rgba(15, 23, 42, 0.14)"
        />

        {/* Tail */}
        <g className="tail-anim">
          {tail === "plume" && (
            <path
              d="M242 256 C295 235, 315 182, 286 156 C268 140, 255 175, 265 202 C252 216, 240 232, 232 246 Z"
              fill={palette.secondary}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
          )}
          {tail !== "plume" && (
            <path
              d={
                tail === "curled"
                  ? "M244 258 C295 250, 304 205, 282 190"
                  : "M244 260 C288 242, 308 214, 316 196"
              }
              fill="none"
              stroke={palette.ear}
              strokeWidth="16"
              strokeLinecap="round"
            />
          )}
        </g>

        {/* Paws / Legs (hidden in loaf mode) */}
        {!isLoaf && (
          <g>
            <rect
              className={animation === "walk" ? "leg-a" : ""}
              x="126"
              y="272"
              width="34"
              height="34"
              rx="17"
              fill={palette.secondary}
              stroke={stroke}
              strokeWidth={strokeWidth}
            />
            <rect
              className={animation === "walk" ? "leg-b" : ""}
              x="200"
              y="272"
              width="34"
              height="34"
              rx="17"
              fill={palette.secondary}
              stroke={stroke}
              strokeWidth={strokeWidth}
            />
          </g>
        )}

        {/* Body + Pattern Layer */}
        <g>
          {isLoaf ? (
            <rect
              x="92"
              y="196"
              width="176"
              height="92"
              rx="46"
              fill={palette.primary}
              stroke={stroke}
              strokeWidth={strokeWidth}
            />
          ) : (
            <ellipse
              cx="180"
              cy="242"
              rx="74"
              ry="64"
              fill={palette.primary}
              stroke={stroke}
              strokeWidth={strokeWidth}
            />
          )}

          {/* Pattern Overlays clipped to body */}
          <g clipPath="url(#bodyClip)">
            {config.patternId === "dog-dalmatian" && (
              <g fill={palette.secondary} opacity="0.85">
                <circle cx="136" cy="226" r="11" />
                <circle cx="222" cy="236" r="13" />
                <circle cx="180" cy="276" r="9" />
              </g>
            )}
            {config.patternId === "cat-calico" && (
              <g>
                <circle cx="226" cy="226" r="30" fill={palette.secondary} />
                <circle cx="132" cy="252" r="22" fill={palette.ear} />
              </g>
            )}
            <ellipse cx="180" cy="256" rx="34" ry="38" fill={palette.belly} />
          </g>
        </g>

        {/* Ears */}
        {ears === "floppy" && (
          <g>
            <rect
              x="82"
              y="112"
              width="40"
              height="88"
              rx="20"
              transform="rotate(10 102 156)"
              fill={palette.ear}
              stroke={stroke}
              strokeWidth={strokeWidth}
            />
            <rect
              x="238"
              y="112"
              width="40"
              height="88"
              rx="20"
              transform="rotate(-10 258 156)"
              fill={palette.ear}
              stroke={stroke}
              strokeWidth={strokeWidth}
            />
          </g>
        )}
        {ears === "pointed" && (
          <g>
            <path
              d="M114 128 L104 54 L152 104 Z"
              fill={palette.ear}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
            <path
              d="M246 128 L256 54 L208 104 Z"
              fill={palette.ear}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
          </g>
        )}
        {ears === "cat" && (
          <g>
            <path
              d="M110 132 L116 68 L166 108 Z"
              fill={palette.ear}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
            <path
              d="M250 132 L244 68 L194 108 Z"
              fill={palette.ear}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
            <path d="M122 122 L125 86 L152 108 Z" fill={palette.accent} />
            <path d="M238 122 L235 86 L208 108 Z" fill={palette.accent} />
          </g>
        )}

        {/* Head */}
        <ellipse
          cx="180"
          cy="144"
          rx="76"
          ry="64"
          fill={palette.primary}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />

        {/* Doberman tan brows & muzzle */}
        {config.patternId === "dog-doberman" && (
          <g fill={palette.belly}>
            <circle cx="150" cy="122" r="8" />
            <circle cx="210" cy="122" r="8" />
            <ellipse cx="180" cy="166" rx="28" ry="20" />
          </g>
        )}

        {/* Head stripe for Blaze Hound */}
        {config.patternId === "dog-stripe" && (
          <rect
            x="169"
            y="82"
            width="22"
            height="58"
            rx="11"
            fill={palette.belly}
            opacity="0.9"
          />
        )}

        {/* Propeller Hat Accessory */}
        {accessory === "propeller" && (
          <g>
            <path
              d="M158 84 Q180 62 202 84 Z"
              fill="#EF4444"
              stroke={stroke}
              strokeWidth={strokeWidth}
            />
            <line
              x1="180"
              y1="68"
              x2="180"
              y2="50"
              stroke="#334155"
              strokeWidth="5"
            />
            <g className="prop-anim">
              <rect x="150" y="44" width="60" height="8" rx="4" fill="#FACC15" />
            </g>
          </g>
        )}

        {/* Eyes & Expressions */}
        {expression === "happy" || animation === "pet" ? (
          <g stroke="#1E293B" strokeWidth="5" fill="none" strokeLinecap="round">
            <path d="M136 144 Q148 130 160 144" />
            <path d="M200 144 Q212 130 224 144" />
          </g>
        ) : (
          <g fill="#1E293B">
            <circle cx="148" cy="142" r="9" />
            <circle cx="212" cy="142" r="9" />
            <circle cx="151" cy="139" r="3" fill="#FFFFFF" />
            <circle cx="215" cy="139" r="3" fill="#FFFFFF" />
          </g>
        )}

        {expression === "grumpy" && (
          <g stroke="#1E293B" strokeWidth="5" strokeLinecap="round">
            <line x1="134" y1="124" x2="160" y2="133" />
            <line x1="226" y1="124" x2="200" y2="133" />
          </g>
        )}

        {/* Cheeks */}
        <ellipse
          cx="128"
          cy="158"
          rx="10"
          ry="6"
          fill={palette.accent}
          opacity={expression === "shy" ? 0.85 : 0.45}
        />
        <ellipse
          cx="232"
          cy="158"
          rx="10"
          ry="6"
          fill={palette.accent}
          opacity={expression === "shy" ? 0.85 : 0.45}
        />

        {/* Nose & Mouth */}
        <ellipse cx="180" cy="156" rx="8" ry="5.5" fill="#1E293B" />
        <path
          d="M166 167 Q173 176 180 166 Q187 176 194 167"
          fill="none"
          stroke="#1E293B"
          strokeWidth="4.2"
          strokeLinecap="round"
        />

        {/* Eating Bowl */}
        {animation === "eat" && (
          <g transform="translate(132, 286)">
            <path
              d="M6 12 H90 L78 36 H18 Z"
              fill="#F97316"
              stroke="#7C2D12"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <ellipse cx="48" cy="12" rx="40" ry="7" fill="#FDBA74" />
          </g>
        )}

        {/* Petting Hearts */}
        {animation === "pet" && (
          <g className="heart-anim" fill="#FB7185">
            <path d="M258 92 C258 80, 276 80, 276 92 C276 104, 258 114, 258 114 C258 114, 240 104, 240 92 C240 80, 258 80, 258 92 Z" />
          </g>
        )}
      </svg>
    </div>
  );
};