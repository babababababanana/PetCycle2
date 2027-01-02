// src/components/PetCanvas.tsx
import React, { useRef } from "react";
import type { FoodInteractionState, PetConfig } from "./pet";

interface PetCanvasProps {
  config: PetConfig;
  food: FoodInteractionState;
  onFoodStart: (x: number, y: number) => void;
  onFoodMove: (x: number, y: number) => void;
  onFoodDrop: (x: number, y: number) => void;
}

export const MOUTH_ANCHOR = { x: 180, y: 168 };
export const MOUTH_PROXIMITY_RADIUS = 58;

export const PetCanvas: React.FC<PetCanvasProps> = ({
  config,
  food,
  onFoodStart,
  onFoodMove,
  onFoodDrop,
}) => {
  const {
    stage,
    animation,
    expression,
    palette,
    ears,
    tail,
    accessory,
    showOutline,
  } = config;

  const svgRef = useRef<SVGSVGElement | null>(null);
  const isResting = stage === "resting";
  const isSleeping = animation === "sleep";
  const isEatingOrMunching = !isSleeping && (animation === "eat" || food.isMunching);
  const scale = stage === "baby" ? 0.84 : 1;
  const stroke = showOutline ? palette.outline : "none";
  const strokeWidth = showOutline ? 4.5 : 0;

  const clientToViewBox = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 180, y: 170 };
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 360;
    const y = ((clientY - rect.top) / rect.height) * 360;
    return {
      x: Math.max(16, Math.min(344, x)),
      y: Math.max(16, Math.min(344, y)),
    };
  };

  let lookX = 0;
  let lookY = 0;
  if (food.active && !isSleeping) {
    const dx = food.x - MOUTH_ANCHOR.x;
    const dy = food.y - MOUTH_ANCHOR.y;
    const dist = Math.hypot(dx, dy) || 1;
    lookX = (dx / dist) * 4.5;
    lookY = (dy / dist) * 3.2;
  }

  const mouthOpen =
    !isSleeping &&
    !food.isMunching &&
    (animation === "eat" || (food.active && food.isNearMouth));

  const activeAnimClass = isSleeping
    ? "anim-sleep"
    : food.isMunching
      ? "anim-munch"
      : `anim-${animation}`;

  return (
    <div className="relative flex items-center justify-center w-full h-[380px] rounded-3xl bg-gradient-to-b from-sky-100 to-indigo-100 overflow-hidden select-none touch-none">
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
          0%, 100% { transform: translateY(2px) scaleY(1); }
          50% { transform: translateY(5px) scaleY(1.02); }
        }
        @keyframes petMunch {
          0%, 100% { transform: translateY(0px) scale(1, 1); }
          50% { transform: translateY(6px) scale(1.06, 0.94); }
        }
        @keyframes petPet {
          0%, 100% { transform: translateY(0px) scale(1, 1); }
          50% { transform: translateY(4px) scale(1.06, 0.94); }
        }
        @keyframes petSleep {
          0%, 100% { transform: translateY(4px) scaleY(0.98); }
          50% { transform: translateY(8px) scaleY(1.02); }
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
          0%, 100% { transform: rotate(-14deg); }
          50% { transform: rotate(18deg); }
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
        @keyframes floatZzz {
          0% { opacity: 0; transform: translate(0px, 8px) scale(0.75); }
          35% { opacity: 0.95; }
          100% { opacity: 0; transform: translate(18px, -34px) scale(1.15); }
        }
        .anim-idle { animation: petIdle 2.2s ease-in-out infinite; }
        .anim-walk { animation: petWalk 0.65s ease-in-out infinite; }
        .anim-eat { animation: petEat 0.9s ease-in-out infinite; }
        .anim-munch { animation: petMunch 0.24s ease-in-out infinite; }
        .anim-pet { animation: petPet 0.8s ease-in-out infinite; }
        .anim-sleep { animation: petSleep 3.2s ease-in-out infinite; }
        .leg-a { animation: legSwingA 0.65s ease-in-out infinite; }
        .leg-b { animation: legSwingB 0.65s ease-in-out infinite; }
        .tail-anim { transform-origin: 245px 255px; animation: tailWag 1.1s ease-in-out infinite; }
        .tail-excited { transform-origin: 245px 255px; animation: tailWag 0.42s ease-in-out infinite; }
        .prop-anim { transform-box: fill-box; transform-origin: center; animation: propSpin 0.25s linear infinite; }
        .heart-anim { animation: floatHeart 1.3s ease-out infinite; }
        .zzz-anim { animation: floatZzz 2.4s ease-out infinite; }
      `}</style>

      <svg
        ref={svgRef}
        viewBox="0 0 360 360"
        className={`w-[330px] h-[330px] ${activeAnimClass}`}
        style={{ transform: `scale(${scale})` }}
        onPointerMove={(e) => {
          if (!food.active) return;
          const pt = clientToViewBox(e.clientX, e.clientY);
          onFoodMove(pt.x, pt.y);
        }}
        onPointerUp={(e) => {
          if (!food.active) return;
          const pt = clientToViewBox(e.clientX, e.clientY);
          onFoodDrop(pt.x, pt.y);
        }}
        onPointerLeave={(e) => {
          if (!food.active) return;
          const pt = clientToViewBox(e.clientX, e.clientY);
          onFoodDrop(pt.x, pt.y);
        }}
      >
        <defs>
          <clipPath id="bodyClip">
            {isResting ? (
              <rect x="92" y="198" width="176" height="90" rx="45" />
            ) : (
              <ellipse cx="180" cy="242" rx="74" ry="64" />
            )}
          </clipPath>
        </defs>

        <ellipse
          cx="180"
          cy="308"
          rx={animation === "walk" ? 66 : isResting ? 88 : 78}
          ry="13"
          fill="rgba(15, 23, 42, 0.14)"
        />

        <g
          className={
            isSleeping || isResting
              ? ""
              : food.isMunching
                ? "tail-excited"
                : "tail-anim"
          }
        >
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

        {!isResting && (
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

        <g>
          {isResting ? (
            <rect
              x="92"
              y="198"
              width="176"
              height="90"
              rx="45"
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
            {config.patternId === "cat-tabby" && (
              <g fill={palette.secondary} opacity="0.45">
                <rect x="150" y="198" width="12" height="36" rx="6" />
                <rect x="174" y="198" width="12" height="44" rx="6" />
                <rect x="198" y="198" width="12" height="36" rx="6" />
              </g>
            )}
            <ellipse cx="180" cy="256" rx="34" ry="38" fill={palette.belly} />
          </g>
        </g>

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
              d="M114 128 L108 58 L128 54 L152 104 Z"
              fill={palette.ear}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
            <path
              d="M246 128 L252 58 L232 54 L208 104 Z"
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

        <ellipse
          cx="180"
          cy="144"
          rx="76"
          ry="64"
          fill={palette.primary}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />

        {config.patternId === "dog-doberman" && (
          <g fill={palette.belly}>
            <circle cx="150" cy="122" r="8" />
            <circle cx="210" cy="122" r="8" />
            <ellipse cx="180" cy="166" rx="28" ry="20" />
          </g>
        )}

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

        {/* Eyes */}
        {isSleeping ? (
          <g stroke="#1E293B" strokeWidth="4.5" fill="none" strokeLinecap="round">
            <path d="M135 144 Q148 153 161 144" />
            <path d="M199 144 Q212 153 225 144" />
          </g>
        ) : food.isMunching || expression === "happy" || animation === "pet" ? (
          <g stroke="#1E293B" strokeWidth="5.2" fill="none" strokeLinecap="round">
            <path d="M135 146 Q148 128 161 146" />
            <path d="M199 146 Q212 128 225 146" />
          </g>
        ) : (
          <g fill="#1E293B">
            <circle cx={148 + lookX} cy={142 + lookY} r="9" />
            <circle cx={212 + lookX} cy={142 + lookY} r="9" />
            <circle cx={151 + lookX * 0.7} cy={139 + lookY * 0.7} r="3" fill="#FFFFFF" />
            <circle cx={215 + lookX * 0.7} cy={139 + lookY * 0.7} r="3" fill="#FFFFFF" />
          </g>
        )}

        {!isSleeping && !food.isMunching && expression === "grumpy" && (
          <g stroke="#1E293B" strokeWidth="5" strokeLinecap="round">
            <line x1="134" y1="124" x2="160" y2="133" />
            <line x1="226" y1="124" x2="200" y2="133" />
          </g>
        )}

        {/* Cheeks */}
        <ellipse
          cx="128"
          cy="158"
          rx={food.isMunching ? 12 : 10}
          ry={food.isMunching ? 7.5 : 6}
          fill={palette.accent}
          opacity={food.isMunching || expression === "shy" ? 0.9 : 0.45}
        />
        <ellipse
          cx="232"
          cy="158"
          rx={food.isMunching ? 12 : 10}
          ry={food.isMunching ? 7.5 : 6}
          fill={palette.accent}
          opacity={food.isMunching || expression === "shy" ? 0.9 : 0.45}
        />

        {/* Nose */}
        <ellipse cx="180" cy="156" rx="8" ry="5.5" fill="#1E293B" />

        {/* Mouth */}
        {mouthOpen ? (
          <g>
            <path
              d="M162 166 Q180 192 198 166 Z"
              fill="#9F1239"
              stroke="#1E293B"
              strokeWidth="3.8"
              strokeLinejoin="round"
            />
            <ellipse cx="180" cy="177" rx="8" ry="5" fill="#FB7185" />
          </g>
        ) : food.isMunching ? (
          <g>
            <path
              d="M161 164 Q180 185 199 164 Q180 171 161 164 Z"
              fill="#9F1239"
              stroke="#1E293B"
              strokeWidth="3.8"
              strokeLinejoin="round"
            />
            <ellipse cx="180" cy="172" rx="7" ry="3.8" fill="#FB7185" />
          </g>
        ) : (
          <path
            d="M165 166 Q173 177 180 166 Q187 177 195 166"
            fill="none"
            stroke="#1E293B"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
        )}

        {/* Hearts on pet or happy munching */}
        {(animation === "pet" || isEatingOrMunching) && !isSleeping && (
          <g className="heart-anim" fill="#FB7185">
            <path d="M258 92 C258 80, 276 80, 276 92 C276 104, 258 114, 258 114 C258 114, 240 104, 240 92 C240 80, 258 80, 258 92 Z" />
          </g>
        )}

        {isSleeping && (
          <g className="zzz-anim" fill="#334155" fontFamily="sans-serif" fontWeight="700">
            <text x="236" y="102" fontSize="18">z</text>
            <text x="250" y="86" fontSize="22">Z</text>
            <text x="266" y="68" fontSize="26">Z</text>
          </g>
        )}

        {food.active && (
          <g
            transform={`translate(${food.x}, ${food.y})`}
            className="cursor-grab active:cursor-grabbing"
            onPointerDown={(e) => {
              e.stopPropagation();
              const pt = clientToViewBox(e.clientX, e.clientY);
              onFoodStart(pt.x, pt.y);
            }}
          >
            <circle
              r="18"
              fill="#F59E0B"
              stroke="#78350F"
              strokeWidth="4"
            />
            <circle cx="-5" cy="-4" r="3" fill="#FEF3C7" />
            <circle cx="5" cy="4" r="2.5" fill="#92400E" />
          </g>
        )}
      </svg>
    </div>
  );
};