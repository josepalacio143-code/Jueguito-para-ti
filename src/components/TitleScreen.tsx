import { useState } from 'react';
import { Music, Volume2, VolumeX, Play, Star, Crown, Swords, Map as MapIcon, Palette } from 'lucide-react';
import { CHARACTERS, ENVIRONMENT_THEMES, type CharacterId, type EnvironmentThemeId, type OutfitId } from '../game/types';
import { LEVELS } from '../game/levels';
import { OutfitModal } from './OutfitModal';
import { LevelSelectModal } from './LevelSelectModal';
import { EnvironmentModal } from './EnvironmentModal';

interface TitleScreenProps {
  activeCharacter: CharacterId;
  levelIndex: number;
  bestStars: number[];
  totalStars: number;
  selectedOutfitGregorio: OutfitId;
  selectedOutfitGisselle: OutfitId;
  environmentTheme: EnvironmentThemeId;
  bestBossRushTime: number | null;
  muted: boolean;
  musicMuted: boolean;
  onSelectCharacter: (id: CharacterId) => void;
  onSelectLevel: (index: number) => void;
  onSelectOutfit: (id: OutfitId, targetChar: CharacterId) => void;
  onSelectEnvironment: (theme: EnvironmentThemeId) => void;
  onStart: () => void;
  onStartBossRush: () => void;
  onToggleMute: () => void;
  onToggleMusicMute: () => void;
}

function formatTimeShort(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function TitleScreen({
  activeCharacter,
  levelIndex,
  bestStars,
  totalStars,
  selectedOutfitGregorio,
  selectedOutfitGisselle,
  environmentTheme,
  bestBossRushTime,
  muted,
  musicMuted,
  onSelectCharacter,
  onSelectLevel,
  onSelectOutfit,
  onSelectEnvironment,
  onStart,
  onStartBossRush,
  onToggleMute,
  onToggleMusicMute,
}: TitleScreenProps) {
  const [showOutfits, setShowOutfits] = useState(false);
  const [showLevels, setShowLevels] = useState(false);
  const [showThemes, setShowThemes] = useState(false);
  const currentLevel = LEVELS[levelIndex] ?? LEVELS[0];
  const currentLevelStars = bestStars[levelIndex] ?? 0;
  const activeThemeMeta =
    ENVIRONMENT_THEMES.find((t) => t.id === environmentTheme) ?? ENVIRONMENT_THEMES[0];

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-4 sm:p-6">
      {/* Top Row: Bespoke SVG Title Lockup + Theme & Sound Controls */}
      <div className="relative flex w-full items-start justify-center pt-11 sm:pt-0">
        <div className="pointer-events-auto absolute top-0 left-0 flex items-center">
          <button
            type="button"
            onClick={() => setShowThemes(true)}
            title={`Ambiente: ${activeThemeMeta.name} (toca para cambiar)`}
            aria-label="Elegir tema del ambiente"
            className="flex h-10 items-center gap-1.5 rounded-full border-2 border-[#1f3557]/25 bg-[#fffaf0]/95 px-3 text-xs font-bold text-[#1f3557] shadow-md transition-transform hover:scale-105 active:scale-95 sm:h-11 sm:px-3.5"
          >
            <Palette className="h-4 w-4 shrink-0 text-[#4f8fcb]" />
            <span className="hidden sm:inline">{activeThemeMeta.name}</span>
            <span
              className="h-3 w-3 shrink-0 rounded-full border border-[#1f3557]/30"
              style={{ backgroundColor: activeThemeMeta.swatch }}
            />
          </button>
        </div>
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

        <div className="pointer-events-auto absolute top-0 right-0 flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onToggleMusicMute}
            aria-label={musicMuted ? 'Activar música' : 'Silenciar música'}
            title={musicMuted ? 'Activar música' : 'Silenciar música'}
            className={`relative flex h-10 w-10 items-center justify-center rounded-full border-2 shadow-md transition-transform hover:scale-105 active:scale-95 sm:h-11 sm:w-11 ${
              musicMuted
                ? 'border-[#1f3557]/20 bg-[#e8e1d3]/95 text-[#6f7e91]'
                : 'border-[#1f3557]/25 bg-[#fff3cf]/95 text-[#9e6208]'
            }`}
          >
            <Music className="h-4 w-4 sm:h-5 sm:w-5" />
            {musicMuted && (
              <span className="absolute h-0.5 w-6 rotate-45 rounded-full bg-[#c93b42]" />
            )}
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Activar efectos de sonido' : 'Silenciar efectos de sonido'}
            title={muted ? 'Activar efectos de sonido' : 'Silenciar efectos de sonido'}
            className={`flex h-10 w-10 items-center justify-center rounded-full border-2 shadow-md transition-transform hover:scale-105 active:scale-95 sm:h-11 sm:w-11 ${
              muted
                ? 'border-[#1f3557]/20 bg-[#e8e1d3]/95 text-[#6f7e91]'
                : 'border-[#1f3557]/20 bg-[#fffaf0]/95 text-[#1f3557]'
            }`}
          >
            {muted ? <VolumeX className="h-4 w-4 sm:h-5 sm:w-5" /> : <Volume2 className="h-4 w-4 sm:h-5 sm:w-5" />}
          </button>
        </div>
      </div>

      {/* Middle viewport kept 100% open so Gregorio & Gisselle shine in 3D! */}
      <div className="flex-1" />

      {/* Bottom Compact Launch Dock (keeps center wide open so Gregorio & Gisselle shine waving in 3D!) */}
      <div className="pointer-events-auto mx-auto flex w-full max-w-[980px] flex-col items-center gap-2">
        <div className="flex w-full flex-col items-center gap-2 rounded-3xl border-2 border-[#1f3557]/15 bg-[#fffbf2]/94 px-3 py-2.5 shadow-[0_12px_32px_rgba(24,52,92,0.24)] sm:px-4 sm:py-3 lg:flex-row lg:justify-between lg:gap-3 lg:px-5">
          {/* Protagonist Switcher featuring the real attached portraits */}
          <div className="flex w-full items-center justify-center gap-2 lg:w-auto">
            {(['gregorio', 'gisselle'] as CharacterId[]).map((id) => {
              const char = CHARACTERS[id];
              const selected = activeCharacter === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectCharacter(id)}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-2xl border-2 px-2.5 py-1.5 transition-all lg:flex-initial ${
                    selected
                      ? 'scale-[1.02] border-[#1f3557] bg-[#fff0c2] text-[#1f3557] shadow-sm'
                      : 'border-[#1f3557]/15 bg-white text-[#4b5d78] hover:border-[#1f3557]/40'
                  }`}
                >
                  <div
                    className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full border-2 sm:h-9 sm:w-9"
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
                  <span className="font-display pr-1 text-sm font-semibold whitespace-nowrap">
                    {char.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Compact Action Row: Niveles, Trajes, Jefes, and Primary Jugar CTA */}
          <div className="grid w-full grid-cols-4 items-center gap-1.5 sm:flex sm:w-auto sm:justify-center sm:gap-2">
            <button
              type="button"
              onClick={() => setShowLevels(true)}
              title={`Nivel ${currentLevel.id}: ${currentLevel.name} (toca para elegir)`}
              className={`font-display flex flex-col items-center justify-center rounded-2xl border-2 px-2 py-1.5 text-xs font-bold transition-transform hover:-translate-y-0.5 active:translate-y-0.5 whitespace-nowrap sm:px-3.5 ${
                currentLevel.boss
                  ? 'border-[#d4971c]/55 bg-[#fff3cf] text-[#5c3d04] hover:bg-[#ffe8a6]'
                  : 'border-[#1f3557]/20 bg-[#e6f2ff] text-[#1f3557] hover:bg-[#d6eaff]'
              }`}
            >
              <span className="flex items-center gap-1">
                {currentLevel.boss ? (
                  <Crown className="h-3.5 w-3.5 fill-[#e09d12] text-[#a36c05]" />
                ) : (
                  <MapIcon className="h-3.5 w-3.5 text-[#2f6fb3]" />
                )}
                <span>N{currentLevel.id}</span>
              </span>
              <span className="flex items-center gap-0.5 text-[10px] font-bold opacity-85">
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    className={`h-2.5 w-2.5 ${
                      n <= currentLevelStars
                        ? 'fill-[#ffd147] text-[#b37b0c]'
                        : 'text-[#1f3557]/25'
                    }`}
                  />
                ))}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowOutfits(true)}
              title="Coronas y Trajes desbloqueables"
              className="font-display flex flex-col items-center justify-center rounded-2xl border-2 border-[#1f3557]/25 bg-[#fff0c2] px-2 py-1.5 text-xs font-bold text-[#1f3557] transition-transform hover:-translate-y-0.5 hover:bg-[#ffe599] active:translate-y-0.5 whitespace-nowrap sm:px-3"
            >
              <span className="flex items-center gap-1">
                <Crown className="h-3.5 w-3.5 fill-[#e09d12] text-[#9e6208]" />
                <span>Trajes</span>
              </span>
              <span className="flex items-center gap-0.5 text-[10px] font-bold text-[#7c5307]">
                <Star className="h-2.5 w-2.5 fill-[#ffd147] text-[#b37b0c]" />
                {totalStars}/{LEVELS.length * 3}
              </span>
            </button>

            <button
              type="button"
              onClick={onStartBossRush}
              title="Sala de Jefes: vence a los 8 reyes seguidos"
              className="font-display flex flex-col items-center justify-center rounded-2xl border-2 border-[#431f59] bg-[#6d3fd1] px-2 py-1.5 text-xs font-bold text-white shadow-[0_3px_0_#311445] transition-transform hover:-translate-y-0.5 hover:bg-[#7d4ee0] active:translate-y-0.5 whitespace-nowrap sm:px-3.5"
            >
              <span className="flex items-center gap-1">
                <Swords className="h-3.5 w-3.5" />
                <span>Jefes</span>
              </span>
              <span className="text-[10px] font-semibold text-[#ffe899]">
                {bestBossRushTime !== null ? formatTimeShort(bestBossRushTime) : '8 Reyes'}
              </span>
            </button>

            <button
              type="button"
              onClick={onStart}
              className="font-display flex items-center justify-center gap-1.5 rounded-2xl border-2 border-[#1f3557] bg-[#f4604a] px-3 py-2.5 text-sm font-bold text-white shadow-[0_4px_0_#1f3557] transition-transform hover:-translate-y-0.5 hover:bg-[#ff6d56] active:translate-y-0.5 active:shadow-[0_1px_0_#1f3557] whitespace-nowrap sm:gap-2 sm:px-6 sm:py-3 sm:text-base"
            >
              <Play className="h-4 w-4 fill-white sm:h-5 sm:w-5" />
              <span>Jugar</span>
            </button>
          </div>
        </div>

        {/* Single flat control hint line (desktop only so phones stay extra clean) */}
        <p className="hidden rounded-full bg-[#1f3557]/80 px-4 py-1 text-xs font-semibold tracking-wide text-[#fff8e6] sm:block">
          WASD Mover · Espacio Saltar ×2 · Shift Esquivar · C Cambiar · Esc Pausa
        </p>
      </div>

      {showLevels && (
        <LevelSelectModal
          levelIndex={levelIndex}
          bestStars={bestStars}
          totalStars={totalStars}
          onSelect={onSelectLevel}
          onClose={() => setShowLevels(false)}
        />
      )}

      {showOutfits && (
        <OutfitModal
          activeCharacter={activeCharacter}
          totalStars={totalStars}
          selectedOutfitGregorio={selectedOutfitGregorio}
          selectedOutfitGisselle={selectedOutfitGisselle}
          onSelect={onSelectOutfit}
          onClose={() => setShowOutfits(false)}
        />
      )}

      {showThemes && (
        <EnvironmentModal
          currentTheme={environmentTheme}
          onSelect={onSelectEnvironment}
          onClose={() => setShowThemes(false)}
        />
      )}
    </div>
  );
}
