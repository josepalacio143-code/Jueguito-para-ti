import { Heart, Pause, Volume2, VolumeX, Repeat2, Wind, Crown } from 'lucide-react';
import { CHARACTERS, type CharacterId, type HudSnapshot } from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  onSwitchCharacter: () => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onTouchMove: (x: number, z: number) => void;
  onTouchJump: () => void;
  onTouchDash: () => void;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function GameHud({
  hud,
  onSwitchCharacter,
  onTogglePause,
  onToggleMute,
  onTouchMove,
  onTouchJump,
  onTouchDash,
}: GameHudProps) {
  const active = CHARACTERS[hud.activeCharacter];
  const partnerId: CharacterId = hud.activeCharacter === 'gregorio' ? 'gisselle' : 'gregorio';
  const partner = CHARACTERS[partnerId];

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-3 sm:p-5">
      {/* Top Perimeter Bar (minimal, no backdrop-filter over WebGL) */}
      <div className="flex items-start justify-between gap-3">
        {/* Left Cluster: Protagonist Switcher + Hearts + Dash */}
        <div className="flex flex-col items-start gap-2">
          <div className="pointer-events-auto flex items-center gap-2 rounded-2xl border-2 border-[#1f3557]/20 bg-[#fffbf2]/94 px-2.5 py-2 shadow-md">
            <button
              type="button"
              onClick={onSwitchCharacter}
              title={`Cambiar a ${partner.name} (C)`}
              className="group flex items-center gap-2 rounded-xl pr-1 transition-transform hover:scale-[1.03] active:scale-95"
            >
              <div
                className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border-2"
                style={{
                  borderColor: active.accentColor,
                  backgroundColor: hud.activeCharacter === 'gregorio' ? '#f9dec4' : '#bfe3f7',
                }}
              >
                <img
                  src={active.portraitUrl}
                  alt={active.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="text-left leading-tight">
                <div className="font-display text-sm font-bold text-[#1f3557]">
                  {active.name}
                </div>
                <div className="flex items-center gap-1 text-[11px] font-semibold text-[#5a6c85]">
                  <Repeat2 className="h-3 w-3" />
                  <span>{partner.name}</span>
                </div>
              </div>
            </button>

            <div className="mx-1 h-7 w-px bg-[#1f3557]/15" />

            {/* Hearts */}
            <div className="flex items-center gap-1" aria-label={`Vidas: ${hud.hearts}`}>
              {Array.from({ length: hud.maxHearts }).map((_, i) => (
                <Heart
                  key={i}
                  className={`h-5 w-5 transition-transform ${
                    i < hud.hearts
                      ? 'fill-[#ea484d] text-[#a62328] scale-100'
                      : 'fill-[#d9d2c5] text-[#aba394] scale-90'
                  }`}
                />
              ))}
            </div>

            {/* Dash indicator */}
            <div
              className={`ml-1 flex h-8 w-8 items-center justify-center rounded-lg border ${
                hud.dashReady
                  ? 'border-[#2f6fb3]/40 bg-[#e6f2ff] text-[#1f5997]'
                  : 'border-[#1f3557]/10 bg-[#ece7dc] text-[#9aa5b5]'
              }`}
              title="Esquivar (Shift)"
            >
              <Wind className="h-4 w-4" />
            </div>
          </div>
        </div>

        {/* Center Compact Progress Strip */}
        <div className="hidden flex-col items-center gap-1 md:flex">
          <div className="rounded-xl border-2 border-[#1f3557]/15 bg-[#fffbf2]/92 px-3.5 py-1.5 shadow-md">
            <div className="mb-1 flex items-center justify-between gap-5 text-[11px] font-bold text-[#1f3557]">
              <span className="font-display">{hud.levelName}</span>
              <span className="font-mono tabular-nums text-[#51647e]">
                {formatTime(hud.elapsed)}
              </span>
            </div>
            <div className="relative h-2 w-44 overflow-hidden rounded-full bg-[#e6dfd1]">
              <div
                className="h-full rounded-full bg-[#f4604a] transition-transform duration-150 ease-out"
                style={{
                  transform: `scaleX(${Math.max(0.03, hud.progress)})`,
                  transformOrigin: 'left',
                }}
              />
            </div>
          </div>
        </div>

        {/* Right Cluster: Coins + Score + Mute + Pause */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="flex items-center gap-3 rounded-2xl border-2 border-[#1f3557]/20 bg-[#fffbf2]/94 px-3.5 py-2 shadow-md">
            <div className="flex items-center gap-1.5">
              <svg viewBox="0 0 28 28" className="h-6 w-6 shrink-0" aria-hidden="true">
                <circle cx="14" cy="14" r="12" fill="#f7c63d" stroke="#9e6208" strokeWidth="2.4" />
                <circle cx="14" cy="14" r="8.5" fill="none" stroke="#c7830d" strokeWidth="1.6" />
                <path
                  d="M14 7.5 L15.8 11.7 L20.4 12.1 L16.9 15.1 L18 19.6 L14 17.2 L10 19.6 L11.1 15.1 L7.6 12.1 L12.2 11.7 Z"
                  fill="#fff3b0"
                />
              </svg>
              <span className="font-display text-lg font-bold tabular-nums text-[#1f3557]">
                {hud.coins}
                <span className="text-xs font-semibold text-[#6f7e91]">/{hud.totalCoins}</span>
              </span>
            </div>

            <div className="h-6 w-px bg-[#1f3557]/15" />

            <span className="font-display text-base font-bold tabular-nums text-[#2c5282]">
              {hud.score.toLocaleString('es-ES')}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={hud.muted ? 'Activar sonido' : 'Silenciar'}
            className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#1f3557]/20 bg-[#fffbf2]/94 text-[#1f3557] shadow-md transition-transform hover:scale-105 active:scale-95"
          >
            {hud.muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            aria-label="Pausa"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#1f3557]/20 bg-[#fffbf2]/94 text-[#1f3557] shadow-md transition-transform hover:scale-105 active:scale-95"
          >
            <Pause className="h-5 w-5 fill-[#1f3557]" />
          </button>
        </div>
      </div>

      {/* Royal Boss Health Bar (Levels 3, 5, 7, 9, 10, 11 — no backdrop-filter over WebGL) */}
      {hud.boss && hud.boss.active && !hud.boss.defeated && (
        <div className="mx-auto mt-3 flex w-full max-w-md flex-col items-center gap-1 rounded-2xl border-2 border-[#3b1c36] bg-[#241227]/94 px-4 py-2.5 shadow-[0_8px_24px_rgba(18,8,24,0.42)]">
          <div className="flex w-full items-center justify-between text-xs font-bold text-[#ffe699]">
            <span className="font-display flex items-center gap-1.5 text-sm tracking-wide">
              <Crown className="h-4 w-4 fill-[#ffd147] text-[#ffd147]" />
              {hud.boss.name}
            </span>
            <span className="font-mono tabular-nums text-[#ffd26a]">
              {hud.boss.hp}/{hud.boss.maxHp}
            </span>
          </div>
          <div className="relative h-3.5 w-full overflow-hidden rounded-full border border-[#ffd147]/45 bg-[#462140]">
            <div
              className={`h-full rounded-full transition-all duration-200 ease-out ${
                hud.boss.kind === 'beetle_king'
                  ? 'bg-gradient-to-r from-[#1fa873] via-[#5be095] to-[#ffd147]'
                  : hud.boss.kind === 'frog_king'
                    ? 'bg-gradient-to-r from-[#34a846] via-[#86ea5e] to-[#ffd147]'
                    : hud.boss.kind === 'wolf_king'
                      ? 'bg-gradient-to-r from-[#d93a47] via-[#ff7b3b] to-[#ffd147]'
                      : hud.boss.kind === 'golem_king'
                        ? 'bg-gradient-to-r from-[#7c4dff] via-[#3bd8f5] to-[#b5fff9]'
                        : 'bg-gradient-to-r from-[#ff4f5e] via-[#ff8f32] to-[#ffd147]'
              }`}
              style={{
                width: `${Math.max(0, Math.min(100, (hud.boss.hp / Math.max(1, hud.boss.maxHp)) * 100))}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Transient Event Toast (e.g. +300, Punto de control, +1 Corazón) */}
      {hud.lastBonkToast && (
        <div className="mx-auto mt-2 rounded-full border-2 border-[#1f3557]/15 bg-[#fff2c2]/95 px-4 py-1 font-display text-sm font-bold text-[#1f3557] shadow-md">
          {hud.lastBonkToast}
        </div>
      )}

      <div className="flex-1" />

      {/* Touch Controls (shown only on touch / narrow screens) */}
      <div className="flex items-end justify-between pb-1 md:hidden">
        <div className="pointer-events-auto grid grid-cols-3 gap-1.5">
          <div />
          <button
            type="button"
            aria-label="Adelante"
            onPointerDown={() => onTouchMove(0, -1)}
            onPointerUp={() => onTouchMove(0, 0)}
            onPointerLeave={() => onTouchMove(0, 0)}
            className="touch-action-none flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#1f3557]/25 bg-[#fffbf2]/90 font-bold text-[#1f3557]"
          >
            ▲
          </button>
          <div />
          <button
            type="button"
            aria-label="Izquierda"
            onPointerDown={() => onTouchMove(-1, 0)}
            onPointerUp={() => onTouchMove(0, 0)}
            onPointerLeave={() => onTouchMove(0, 0)}
            className="touch-action-none flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#1f3557]/25 bg-[#fffbf2]/90 font-bold text-[#1f3557]"
          >
            ◀
          </button>
          <button
            type="button"
            aria-label="Atrás"
            onPointerDown={() => onTouchMove(0, 1)}
            onPointerUp={() => onTouchMove(0, 0)}
            onPointerLeave={() => onTouchMove(0, 0)}
            className="touch-action-none flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#1f3557]/25 bg-[#fffbf2]/90 font-bold text-[#1f3557]"
          >
            ▼
          </button>
          <button
            type="button"
            aria-label="Derecha"
            onPointerDown={() => onTouchMove(1, 0)}
            onPointerUp={() => onTouchMove(0, 0)}
            onPointerLeave={() => onTouchMove(0, 0)}
            className="touch-action-none flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#1f3557]/25 bg-[#fffbf2]/90 font-bold text-[#1f3557]"
          >
            ▶
          </button>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onPointerDown={onTouchDash}
            className="touch-action-none font-display flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#1f3557] bg-[#3b82f6] text-xs font-bold text-white shadow-md"
          >
            Esquiva
          </button>
          <button
            type="button"
            onPointerDown={onTouchJump}
            className="touch-action-none font-display flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#1f3557] bg-[#f4604a] text-sm font-bold text-white shadow-md"
          >
            Saltar
          </button>
        </div>
      </div>
    </div>
  );
}
