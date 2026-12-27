import { useEffect, useRef, useState } from 'react';
import { Heart, Pause, Music, Volume2, VolumeX, Repeat2, Wind, Crown, Shield, Magnet, Feather, Swords } from 'lucide-react';
import { CHARACTERS, type CharacterId, type HudSnapshot } from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  onSwitchCharacter: () => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onToggleMusicMute: () => void;
  onTouchMove: (x: number, z: number) => void;
  onTouchJump: () => void;
  onTouchDash: () => void;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

const JOYSTICK_BASE_SIZE = 116;
const JOYSTICK_MAX_OFFSET = 38;
const JOYSTICK_DEADZONE = 0.1;

function VirtualJoystick({ onMove }: { onMove: (x: number, z: number) => void }) {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const onMoveRef = useRef(onMove);
  onMoveRef.current = onMove;
  const [knob, setKnob] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const updateFromClientPos = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > JOYSTICK_MAX_OFFSET) {
      dx = (dx / dist) * JOYSTICK_MAX_OFFSET;
      dy = (dy / dist) * JOYSTICK_MAX_OFFSET;
    }
    const nx = dx / JOYSTICK_MAX_OFFSET;
    const ny = dy / JOYSTICK_MAX_OFFSET;
    const mag = Math.hypot(nx, ny);
    setKnob({ x: dx, y: dy, active: true });
    if (mag < JOYSTICK_DEADZONE) {
      onMoveRef.current(0, 0);
    } else {
      const scaled = (mag - JOYSTICK_DEADZONE) / (1 - JOYSTICK_DEADZONE);
      onMoveRef.current((nx / mag) * scaled, (ny / mag) * scaled);
    }
  };

  const resetStick = () => {
    pointerIdRef.current = null;
    setKnob({ x: 0, y: 0, active: false });
    onMoveRef.current(0, 0);
  };

  useEffect(() => {
    return () => {
      onMoveRef.current(0, 0);
    };
  }, []);

  return (
    <div
      ref={baseRef}
      role="application"
      aria-label="Joystick de movimiento"
      onPointerDown={(e) => {
        if (pointerIdRef.current !== null) return;
        e.preventDefault();
        pointerIdRef.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClientPos(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (pointerIdRef.current !== e.pointerId) return;
        e.preventDefault();
        updateFromClientPos(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (pointerIdRef.current !== e.pointerId) return;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
        resetStick();
      }}
      onPointerCancel={(e) => {
        if (pointerIdRef.current !== e.pointerId) return;
        resetStick();
      }}
      onLostPointerCapture={() => {
        if (pointerIdRef.current !== null) resetStick();
      }}
      style={{ width: JOYSTICK_BASE_SIZE, height: JOYSTICK_BASE_SIZE }}
      className={`pointer-events-auto relative flex touch-none select-none items-center justify-center rounded-full border-3 shadow-lg transition-colors ${
        knob.active
          ? 'border-[#f4604a] bg-[#fffbf2]/82'
          : 'border-[#1f3557]/35 bg-[#fffbf2]/68'
      }`}
    >
      {/* Subtle directional notches */}
      <div className="pointer-events-none absolute top-2 h-1.5 w-1.5 rounded-full bg-[#1f3557]/35" />
      <div className="pointer-events-none absolute bottom-2 h-1.5 w-1.5 rounded-full bg-[#1f3557]/35" />
      <div className="pointer-events-none absolute left-2 h-1.5 w-1.5 rounded-full bg-[#1f3557]/35" />
      <div className="pointer-events-none absolute right-2 h-1.5 w-1.5 rounded-full bg-[#1f3557]/35" />
      <div className="pointer-events-none h-11 w-11 rounded-full border border-[#1f3557]/15 bg-[#1f3557]/5" />

      {/* Draggable thumbstick knob */}
      <div
        style={{
          transform: `translate3d(${knob.x}px, ${knob.y}px, 0) scale(${knob.active ? 1.06 : 1})`,
        }}
        className={`pointer-events-none absolute flex h-12 w-12 items-center justify-center rounded-full border-2 shadow-md transition-transform ${
          knob.active
            ? 'duration-0 border-[#1f3557] bg-gradient-to-b from-[#ff7a66] to-[#f4604a]'
            : 'duration-150 border-[#1f3557]/70 bg-gradient-to-b from-[#ffffff] to-[#ede5d4]'
        }`}
      >
        <div
          className={`h-4 w-4 rounded-full ${
            knob.active ? 'bg-[#ffe6b0]/90' : 'bg-[#1f3557]/18'
          }`}
        />
      </div>
    </div>
  );
}

export function GameHud({
  hud,
  onSwitchCharacter,
  onTogglePause,
  onToggleMute,
  onToggleMusicMute,
  onTouchMove,
  onTouchJump,
  onTouchDash,
}: GameHudProps) {
  const active = CHARACTERS[hud.activeCharacter];
  const partnerId: CharacterId = hud.activeCharacter === 'gregorio' ? 'gisselle' : 'gregorio';
  const partner = CHARACTERS[partnerId];
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)');
    const sync = () => setIsTouchDevice(mq.matches || navigator.maxTouchPoints > 0);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  const progressPct = Math.max(
    8,
    ((hud.bossRushIndex + (hud.boss?.defeated ? 1 : 0)) / Math.max(1, hud.bossRushTotal)) * 100
  );

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-3 sm:p-5">
      {/* Top Perimeter Bar (minimal, no backdrop-filter over WebGL) */}
      <div className="flex flex-wrap items-start justify-between gap-2 sm:flex-nowrap sm:gap-3">
        {/* Left Cluster: Protagonist Switcher + Hearts + Dash */}
        <div className="flex flex-col items-start gap-2">
          <div className="pointer-events-auto flex items-center gap-1.5 rounded-2xl border-2 border-[#1f3557]/20 bg-[#fffbf2]/94 px-2 py-1.5 shadow-md sm:gap-2 sm:px-2.5 sm:py-2">
            <button
              type="button"
              onClick={onSwitchCharacter}
              title={`Cambiar a ${partner.name} (C)`}
              className="group flex items-center gap-2 rounded-xl pr-0.5 transition-transform hover:scale-[1.03] active:scale-95 sm:pr-1"
            >
              <div
                className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border-2 sm:h-10 sm:w-10"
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
              <div className="hidden text-left leading-tight sm:block">
                <div className="font-display text-sm font-bold text-[#1f3557]">
                  {active.name}
                </div>
                <div className="flex items-center gap-1 text-[11px] font-semibold text-[#5a6c85]">
                  <Repeat2 className="h-3 w-3" />
                  <span>{partner.name}</span>
                </div>
              </div>
            </button>

            <div className="mx-0.5 h-6 w-px bg-[#1f3557]/15 sm:mx-1 sm:h-7" />

            {/* Hearts */}
            <div className="flex items-center gap-0.5 sm:gap-1" aria-label={`Vidas: ${hud.hearts}`}>
              {Array.from({ length: hud.maxHearts }).map((_, i) => (
                <Heart
                  key={i}
                  className={`h-4 w-4 transition-transform sm:h-5 sm:w-5 ${
                    i < hud.hearts
                      ? 'fill-[#ea484d] text-[#a62328] scale-100'
                      : 'fill-[#d9d2c5] text-[#aba394] scale-90'
                  }`}
                />
              ))}
            </div>

            {/* Dash indicator */}
            <div
              className={`ml-0.5 flex h-7 w-7 items-center justify-center rounded-lg border sm:ml-1 sm:h-8 sm:w-8 ${
                hud.dashReady
                  ? 'border-[#2f6fb3]/40 bg-[#e6f2ff] text-[#1f5997]'
                  : 'border-[#1f3557]/10 bg-[#ece7dc] text-[#9aa5b5]'
              }`}
              title="Esquivar (Shift)"
            >
              <Wind className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          {/* Active Power-Up Badges (only shown when active) */}
          {(hud.powerUps.shield || hud.powerUps.magnetTimer > 0 || hud.powerUps.tripleJumpTimer > 0) && (
            <div className="flex flex-wrap items-center gap-1.5">
              {hud.powerUps.shield && (
                <div className="flex items-center gap-1 rounded-xl border-2 border-[#0e7490] bg-[#cffafe] px-2.5 py-1 text-xs font-bold text-[#155e75] shadow-sm">
                  <Shield className="h-3.5 w-3.5 fill-[#38d9ff] text-[#0e7490]" />
                  <span>Escudo</span>
                </div>
              )}
              {hud.powerUps.magnetTimer > 0 && (
                <div className="flex items-center gap-1 rounded-xl border-2 border-[#a16207] bg-[#fef3c7] px-2.5 py-1 text-xs font-bold tabular-nums text-[#854d0e] shadow-sm">
                  <Magnet className="h-3.5 w-3.5 text-[#a16207]" />
                  <span>{Math.ceil(hud.powerUps.magnetTimer)}s</span>
                </div>
              )}
              {hud.powerUps.tripleJumpTimer > 0 && (
                <div className="flex items-center gap-1 rounded-xl border-2 border-[#6b21a8] bg-[#f3e8ff] px-2.5 py-1 text-xs font-bold tabular-nums text-[#581c87] shadow-sm">
                  <Feather className="h-3.5 w-3.5 text-[#7e22ce]" />
                  <span>×3 {Math.ceil(hud.powerUps.tripleJumpTimer)}s</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Center Compact Progress Strip (Desktop) */}
        <div className="hidden flex-col items-center gap-1 md:flex">
          {hud.bossRush ? (
            <div className="rounded-xl border-2 border-[#431f59] bg-[#2a153a]/94 px-4 py-1.5 shadow-md">
              <div className="mb-1 flex items-center justify-between gap-5 text-xs font-bold text-[#ffe899]">
                <span className="font-display flex items-center gap-1.5">
                  <Swords className="h-3.5 w-3.5 text-[#ffd147]" />
                  Sala de Jefes · {hud.bossRushIndex + 1}/{hud.bossRushTotal}
                </span>
                <span className="font-mono tabular-nums text-white">
                  {formatTime(hud.bossRushElapsed)}
                </span>
              </div>
              <div className="relative h-2 w-48 overflow-hidden rounded-full bg-[#4a2663]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#a855f7] via-[#ffd147] to-[#f4604a] transition-all duration-200 ease-out"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          ) : (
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
          )}
        </div>

        {/* Right Cluster: Coins + Score + Mute + Pause */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <div className="flex items-center gap-2 rounded-2xl border-2 border-[#1f3557]/20 bg-[#fffbf2]/94 px-2.5 py-1.5 shadow-md sm:gap-3 sm:px-3.5 sm:py-2">
            <div className="flex items-center gap-1 sm:gap-1.5">
              <svg viewBox="0 0 28 28" className="h-5 w-5 shrink-0 sm:h-6 sm:w-6" aria-hidden="true">
                <circle cx="14" cy="14" r="12" fill="#f7c63d" stroke="#9e6208" strokeWidth="2.4" />
                <circle cx="14" cy="14" r="8.5" fill="none" stroke="#c7830d" strokeWidth="1.6" />
                <path
                  d="M14 7.5 L15.8 11.7 L20.4 12.1 L16.9 15.1 L18 19.6 L14 17.2 L10 19.6 L11.1 15.1 L7.6 12.1 L12.2 11.7 Z"
                  fill="#fff3b0"
                />
              </svg>
              <span className="font-display text-base font-bold tabular-nums text-[#1f3557] sm:text-lg">
                {hud.coins}
                <span className="text-[11px] font-semibold text-[#6f7e91] sm:text-xs">/{hud.totalCoins}</span>
              </span>
            </div>

            <div className="hidden h-6 w-px bg-[#1f3557]/15 sm:block" />

            <span className="font-display hidden text-base font-bold tabular-nums text-[#2c5282] sm:inline">
              {hud.score.toLocaleString('es-ES')}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleMusicMute}
            aria-label={hud.musicMuted ? 'Activar música' : 'Silenciar música'}
            title={hud.musicMuted ? 'Activar música' : 'Silenciar música'}
            className={`relative flex h-10 w-10 items-center justify-center rounded-2xl border-2 shadow-md transition-transform hover:scale-105 active:scale-95 sm:h-11 sm:w-11 ${
              hud.musicMuted
                ? 'border-[#1f3557]/20 bg-[#e8e1d3]/94 text-[#6f7e91]'
                : 'border-[#1f3557]/20 bg-[#fff3cf]/94 text-[#9e6208]'
            }`}
          >
            <Music className="h-4 w-4 sm:h-5 sm:w-5" />
            {hud.musicMuted && (
              <span className="absolute h-0.5 w-6 rotate-45 rounded-full bg-[#c93b42]" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={hud.muted ? 'Activar efectos de sonido' : 'Silenciar efectos de sonido'}
            title={hud.muted ? 'Activar efectos de sonido' : 'Silenciar efectos de sonido'}
            className={`flex h-10 w-10 items-center justify-center rounded-2xl border-2 shadow-md transition-transform hover:scale-105 active:scale-95 sm:h-11 sm:w-11 ${
              hud.muted
                ? 'border-[#1f3557]/20 bg-[#e8e1d3]/94 text-[#6f7e91]'
                : 'border-[#1f3557]/20 bg-[#fffbf2]/94 text-[#1f3557]'
            }`}
          >
            {hud.muted ? <VolumeX className="h-4 w-4 sm:h-5 sm:w-5" /> : <Volume2 className="h-4 w-4 sm:h-5 sm:w-5" />}
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            aria-label="Pausa"
            className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-[#1f3557]/20 bg-[#fffbf2]/94 text-[#1f3557] shadow-md transition-transform hover:scale-105 active:scale-95 sm:h-11 sm:w-11"
          >
            <Pause className="h-4 w-4 fill-[#1f3557] sm:h-5 sm:w-5" />
          </button>
        </div>
      </div>

      {/* Compact Mobile Progress / Boss Rush Strip */}
      <div className="mx-auto mt-1.5 flex w-full justify-center md:hidden">
        {hud.bossRush ? (
          <div className="flex items-center gap-3 rounded-xl border-2 border-[#431f59] bg-[#2a153a]/94 px-3 py-1 shadow-md">
            <span className="font-display flex items-center gap-1 text-xs font-bold text-[#ffe899]">
              <Swords className="h-3.5 w-3.5 text-[#ffd147]" />
              Jefes {hud.bossRushIndex + 1}/{hud.bossRushTotal}
            </span>
            <div className="relative h-1.5 w-20 overflow-hidden rounded-full bg-[#4a2663]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#a855f7] via-[#ffd147] to-[#f4604a] transition-all duration-200 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="font-mono text-xs font-bold tabular-nums text-white">
              {formatTime(hud.bossRushElapsed)}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 rounded-xl border-2 border-[#1f3557]/15 bg-[#fffbf2]/92 px-3 py-1 shadow-md">
            <span className="font-display max-w-[140px] truncate text-[11px] font-bold text-[#1f3557]">
              {hud.levelName}
            </span>
            <div className="relative h-1.5 w-16 overflow-hidden rounded-full bg-[#e6dfd1]">
              <div
                className="h-full rounded-full bg-[#f4604a] transition-transform duration-150 ease-out"
                style={{
                  transform: `scaleX(${Math.max(0.03, hud.progress)})`,
                  transformOrigin: 'left',
                }}
              />
            </div>
            <span className="font-mono text-[11px] font-bold tabular-nums text-[#51647e]">
              {formatTime(hud.elapsed)}
            </span>
          </div>
        )}
      </div>

      {/* Royal Boss Health Bar (Levels 3, 5, 7, 9, 11, 13, 15, 17 — no backdrop-filter over WebGL) */}
      {hud.boss && hud.boss.active && !hud.boss.defeated && (
        <div className="mx-auto mt-2.5 flex w-full max-w-md flex-col items-center gap-1 rounded-2xl border-2 border-[#3b1c36] bg-[#241227]/94 px-4 py-2 shadow-[0_8px_24px_rgba(18,8,24,0.42)] sm:mt-3 sm:py-2.5">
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
                    : hud.boss.kind === 'bee_queen'
                      ? 'bg-gradient-to-r from-[#3b2908] via-[#ffb81c] to-[#fff07a]'
                      : hud.boss.kind === 'crab_king'
                        ? 'bg-gradient-to-r from-[#b82d2d] via-[#ff6b4a] to-[#ffd147]'
                        : hud.boss.kind === 'chicken_king'
                          ? 'bg-gradient-to-r from-[#2c2533] via-[#e83c48] to-[#ffe14a]'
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

      {/* Mobile / Touch Controls: Virtual Analog Joystick + Action Buttons */}
      <div className={`items-end justify-between px-1 pb-2 ${isTouchDevice ? 'flex' : 'flex md:hidden'}`}>
        <VirtualJoystick onMove={onTouchMove} />

        <div className="pointer-events-auto flex items-end gap-2.5">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onTouchDash();
            }}
            className="touch-none select-none font-display flex h-14 w-14 flex-col items-center justify-center rounded-full border-2 border-[#1f3557] bg-[#3b82f6] text-[11px] font-bold leading-none text-white shadow-lg active:scale-95"
          >
            <Wind className="mb-0.5 h-4 w-4" />
            <span>Esquiva</span>
          </button>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onTouchJump();
            }}
            className="touch-none select-none font-display flex h-18 w-18 items-center justify-center rounded-full border-2 border-[#1f3557] bg-[#f4604a] text-sm font-bold text-white shadow-lg active:scale-95"
          >
            Saltar
          </button>
        </div>
      </div>
    </div>
  );
}
