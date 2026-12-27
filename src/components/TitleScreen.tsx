import { Volume2, VolumeX, Play, Star, Crown } from 'lucide-react';
import { CHARACTERS, type CharacterId } from '../game/types';
import { LEVELS } from '../game/levels';

interface TitleScreenProps {
  activeCharacter: CharacterId;
  levelIndex: number;
  bestStars: number[];
  muted: boolean;
  onSelectCharacter: (id: CharacterId) => void;
  onSelectLevel: (index: number) => void;
  onStart: () => void;
  onToggleMute: () => void;
}

export function TitleScreen({
  activeCharacter,
  levelIndex,
  bestStars,
  muted,
  onSelectCharacter,
  onSelectLevel,
  onStart,
  onToggleMute,
}: TitleScreenProps) {
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-4 sm:p-6">
      {/* Top Row: Bespoke SVG Title Lockup + Sound Button */}
      <div className="relative flex w-full items-start justify-center">
        <div className="flex flex-col items-center text-center drop-shadow-[0_4px_14px_rgba(24,52,92,0.34)]">
          <svg
            viewBox="0 0 640 124"
            className="h-auto w-[min(90vw,540px)]"
            role="img"
            aria-label="Gregorio y Gisselle: Aventura en las Nubes"
          >
            <defs>
              <linearGradient id="ggTitleGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fffdf5" />
                <stop offset="65%" stopColor="#ffe58f" />
                <stop offset="100%" stopColor="#f5b832" />
              </linearGradient>
              <linearGradient id="ggHeartGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ff7481" />
                <stop offset="100%" stopColor="#d93843" />
              </linearGradient>
            </defs>

            {/* Little twin stars framing the title */}
            <path
              d="M46 42 L51 54 L63 55 L54 63 L56 75 L46 68 L36 75 L38 63 L29 55 L41 54 Z"
              fill="#ffd95a"
              stroke="#243a5e"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <path
              d="M594 42 L599 54 L611 55 L602 63 L604 75 L594 68 L584 75 L586 63 L577 55 L589 54 Z"
              fill="#ffd95a"
              stroke="#243a5e"
              strokeWidth="4"
              strokeLinejoin="round"
            />

            {/* Main Title Text */}
            <text
              x="320"
              y="68"
              textAnchor="middle"
              fontFamily="Fredoka, ui-rounded, system-ui, sans-serif"
              fontSize="56"
              fontWeight="700"
              fill="url(#ggTitleGrad)"
              stroke="#1f3557"
              strokeWidth="11"
              paintOrder="stroke fill"
              strokeLinejoin="round"
            >
              Gregorio y Gisselle
            </text>

            {/* Subtitle Ribbon */}
            <g transform="translate(320, 100)">
              <rect
                x="-176"
                y="-15"
                width="352"
                height="30"
                rx="15"
                fill="#1f3557"
                fillOpacity="0.92"
                stroke="#ffe17c"
                strokeWidth="2.5"
              />
              <path
                d="M0 7 C-8 2 -11 -2 -11 -5.5 C-11 -8.5 -8.5 -10.5 -5.8 -10.5 C-3.3 -10.5 -1.4 -9 0 -7 C1.4 -9 3.3 -10.5 5.8 -10.5 C8.5 -10.5 11 -8.5 11 -5.5 C11 -2 8 2 0 7 Z"
                transform="translate(-145, 2) scale(0.86)"
                fill="url(#ggHeartGrad)"
              />
              <text
                x="14"
                y="5.5"
                textAnchor="middle"
                fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
                fontSize="14"
                fontWeight="700"
                letterSpacing="1.6"
                fill="#fff8e3"
              >
                AVENTURA EN LAS NUBES
              </text>
            </g>
          </svg>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Activar sonido' : 'Silenciar'}
          className="pointer-events-auto absolute top-0 right-0 flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#1f3557]/20 bg-[#fffaf0]/95 text-[#1f3557] shadow-md transition-transform hover:scale-105 active:scale-95"
        >
          {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
      </div>

      {/* Middle viewport kept 100% open so Gregorio & Gisselle shine in 3D! */}
      <div className="flex-1" />

      {/* Bottom Compact Launch Dock (no backdrop-filter over WebGL!) */}
      <div className="pointer-events-auto mx-auto flex w-full max-w-[960px] flex-col items-center gap-3">
        <div className="flex w-full flex-col items-center gap-3 rounded-3xl border-2 border-[#1f3557]/15 bg-[#fffbf2]/95 px-4 py-3.5 shadow-[0_12px_32px_rgba(24,52,92,0.24)] lg:flex-row lg:justify-between lg:gap-4 lg:px-5">
          {/* Protagonist Switcher featuring the real attached portraits */}
          <div className="flex items-center gap-2">
            {(['gregorio', 'gisselle'] as CharacterId[]).map((id) => {
              const char = CHARACTERS[id];
              const selected = activeCharacter === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectCharacter(id)}
                  className={`flex items-center gap-2 rounded-2xl border-2 px-2.5 py-1.5 transition-all ${
                    selected
                      ? 'scale-[1.03] border-[#1f3557] bg-[#fff0c2] text-[#1f3557] shadow-sm'
                      : 'border-[#1f3557]/15 bg-white text-[#4b5d78] hover:border-[#1f3557]/40'
                  }`}
                >
                  <div
                    className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border-2"
                    style={{
                      borderColor: selected ? char.accentColor : 'rgba(31,53,87,0.2)',
                      backgroundColor: id === 'gregorio' ? '#f9dec4' : '#bfe3f7',
                    }}
                  >
                    <img
                      src={char.portraitUrl}
                      alt={char.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <span className="font-display pr-1 text-base font-semibold whitespace-nowrap">
                    {char.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Level Selector Grid (11 levels, crown marks boss arenas 3, 5, 7, 9, 10, 11!) */}
          <div className="grid grid-cols-6 gap-1.5">
            {LEVELS.map((lvl, idx) => {
              const active = levelIndex === idx;
              const stars = bestStars[idx] ?? 0;
              const isBoss = Boolean(lvl.boss);
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => onSelectLevel(idx)}
                  title={`${lvl.id}. ${lvl.name}${isBoss ? ' (Jefe)' : ''}`}
                  className={`flex flex-col items-center rounded-xl border-2 px-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#1f3557] bg-[#2f6fb3] text-white'
                      : isBoss
                        ? 'border-[#d4971c]/45 bg-[#fff3cf] text-[#5c3d04] hover:bg-[#ffe8a6]'
                        : 'border-[#1f3557]/12 bg-[#f3ede0] text-[#324663] hover:bg-[#e7decb]'
                  }`}
                >
                  <span className="font-display flex items-center gap-0.5 text-xs font-semibold leading-tight">
                    <span>N{lvl.id}</span>
                    {isBoss && (
                      <Crown
                        className={`h-2.5 w-2.5 ${
                          active ? 'fill-[#ffd147] text-[#ffd147]' : 'fill-[#e09d12] text-[#a36c05]'
                        }`}
                      />
                    )}
                  </span>
                  <div className="mt-0.5 flex items-center gap-0.5">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`h-2 w-2 ${
                          n <= stars
                            ? 'fill-[#ffd147] text-[#ffd147]'
                            : active
                              ? 'text-white/35'
                              : 'text-[#1f3557]/20'
                        }`}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Primary Start CTA */}
          <button
            type="button"
            onClick={onStart}
            className="font-display flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#1f3557] bg-[#f4604a] px-7 py-3 text-lg font-bold text-white shadow-[0_4px_0_#1f3557] transition-transform hover:-translate-y-0.5 hover:bg-[#ff6d56] active:translate-y-0.5 active:shadow-[0_1px_0_#1f3557] sm:w-auto whitespace-nowrap shrink-0"
          >
            <Play className="h-5 w-5 fill-white" />
            <span>Jugar</span>
          </button>
        </div>

        {/* Single flat control hint line */}
        <p className="rounded-full bg-[#1f3557]/80 px-4 py-1 text-xs font-semibold tracking-wide text-[#fff8e6]">
          WASD Mover · Espacio Saltar ×2 · Shift Esquivar · C Cambiar · Esc Pausa
        </p>
      </div>
    </div>
  );
}
