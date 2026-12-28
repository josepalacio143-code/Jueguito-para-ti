import { useState } from 'react';
import { Home, Play, RotateCcw, Star, ArrowRight, Trophy, Music, Volume2, VolumeX, Palette } from 'lucide-react';
import { CHARACTERS, ENVIRONMENT_THEMES, type EnvironmentThemeId, type HudSnapshot } from '../game/types';
import { EnvironmentModal } from './EnvironmentModal';

interface OverlayModalProps {
  hud: HudSnapshot;
  onResume: () => void;
  onRestart: () => void;
  onNextLevel: () => void;
  onTitle: () => void;
  onSelectEnvironment: (theme: EnvironmentThemeId) => void;
  onToggleMute: () => void;
  onToggleMusicMute: () => void;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function OverlayModal({
  hud,
  onResume,
  onRestart,
  onNextLevel,
  onTitle,
  onSelectEnvironment,
  onToggleMute,
  onToggleMusicMute,
}: OverlayModalProps) {
  const [showThemes, setShowThemes] = useState(false);

  if (hud.mode !== 'paused' && hud.mode !== 'victory' && hud.mode !== 'gameover') {
    return null;
  }

  const activeThemeMeta =
    ENVIRONMENT_THEMES.find((t) => t.id === hud.environmentTheme) ?? ENVIRONMENT_THEMES[0];

  const isVictory = hud.mode === 'victory';
  const isPaused = hud.mode === 'paused';
  const hasNext = hud.bossRush ? false : hud.levelIndex < hud.totalLevels - 1;

  return (
    <div className="pointer-events-auto absolute inset-0 z-20 flex items-center justify-center bg-[#14253d]/55 p-4">
      <div className="flex w-full max-w-sm flex-col items-center rounded-3xl border-2 border-[#1f3557] bg-[#fffbf2] p-6 text-center shadow-[0_18px_48px_rgba(12,26,48,0.38)]">
        {/* Duo Portrait Medallion */}
        <div className="mb-3 flex items-center justify-center -space-x-3">
          {(['gregorio', 'gisselle'] as const).map((id) => (
            <div
              key={id}
              className="h-14 w-14 overflow-hidden rounded-full border-3 border-[#fffbf2] shadow-md"
              style={{
                backgroundColor: id === 'gregorio' ? '#f9dec4' : '#bfe3f7',
              }}
            >
              <img
                src={CHARACTERS[id].portraitUrl}
                alt={CHARACTERS[id].name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top"
              />
            </div>
          ))}
        </div>

        <h2 className="font-display text-3xl font-bold text-[#1f3557]">
          {isPaused
            ? 'Pausa'
            : isVictory
              ? hud.bossRush
                ? '¡Sala de Jefes!'
                : hasNext
                  ? '¡Nivel Completado!'
                  : '¡Aventura Completada!'
              : '¡Buen intento!'}
        </h2>
        <p className="mt-1 text-sm font-medium text-[#5c6f89]">
          {isVictory && hud.bossRush
            ? '¡Venciste a los 8 reyes seguidos!'
            : isVictory && !hasNext
              ? '¡Derrotaste a los 8 reyes y conquistaste las nubes!'
              : hud.bossRush
                ? `Jefe ${hud.bossRushIndex + 1}/${hud.bossRushTotal} · ${hud.levelName}`
                : hud.levelName}
        </p>

        {/* New Boss Rush Record Badge */}
        {isVictory && hud.bossRush && hud.bossRushNewRecord && (
          <div className="mt-3 flex items-center gap-1.5 rounded-full border-2 border-[#b37b0c] bg-[#fff0b3] px-3.5 py-1 text-xs font-bold text-[#7c5307]">
            <Trophy className="h-4 w-4 fill-[#ffd147] text-[#b37b0c]" />
            <span>¡Nuevo Récord de Tiempo!</span>
          </div>
        )}

        {/* Stars earned on regular level victory */}
        {isVictory && !hud.bossRush && (
          <div className="mt-4 flex items-center gap-2">
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                className={`h-9 w-9 ${
                  n <= hud.starsEarned
                    ? 'fill-[#ffd147] text-[#b37b0c]'
                    : 'fill-[#e8e1d3] text-[#c7beae]'
                }`}
              />
            ))}
          </div>
        )}

        {/* Numeric summary strip */}
        {hud.bossRush ? (
          <div className="mt-5 grid w-full grid-cols-3 divide-x divide-[#1f3557]/12 rounded-2xl bg-[#f4ede0] py-3">
            <div className="px-2">
              <div className="text-[11px] font-semibold text-[#667892]">Reyes</div>
              <div className="font-display text-lg font-bold tabular-nums text-[#1f3557]">
                {isVictory ? hud.bossRushTotal : hud.bossRushIndex}/{hud.bossRushTotal}
              </div>
            </div>
            <div className="px-2">
              <div className="text-[11px] font-semibold text-[#667892]">Tiempo</div>
              <div className="font-display text-lg font-bold tabular-nums text-[#1f3557]">
                {formatTime(hud.bossRushElapsed)}
              </div>
            </div>
            <div className="px-2">
              <div className="text-[11px] font-semibold text-[#667892]">Récord</div>
              <div className="font-display text-lg font-bold tabular-nums text-[#6d3fd1]">
                {hud.bestBossRushTime !== null ? formatTime(hud.bestBossRushTime) : '--:--'}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-5 grid w-full grid-cols-3 divide-x divide-[#1f3557]/12 rounded-2xl bg-[#f4ede0] py-3">
            <div className="px-2">
              <div className="text-[11px] font-semibold text-[#667892]">Monedas</div>
              <div className="font-display text-lg font-bold tabular-nums text-[#1f3557]">
                {hud.coins}/{hud.totalCoins}
              </div>
            </div>
            <div className="px-2">
              <div className="text-[11px] font-semibold text-[#667892]">Tiempo</div>
              <div className="font-display text-lg font-bold tabular-nums text-[#1f3557]">
                {formatTime(hud.elapsed)}
              </div>
            </div>
            <div className="px-2">
              <div className="text-[11px] font-semibold text-[#667892]">Puntos</div>
              <div className="font-display text-lg font-bold tabular-nums text-[#1f3557]">
                {hud.score.toLocaleString('es-ES')}
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="mt-6 flex w-full flex-col gap-2.5">
          {isPaused && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onToggleMusicMute}
                  className={`font-display flex items-center justify-center gap-1.5 rounded-2xl border-2 py-2.5 text-sm font-bold transition-colors ${
                    hud.musicMuted
                      ? 'border-[#1f3557]/20 bg-[#ebe5d8] text-[#6f7e91]'
                      : 'border-[#b37b0c]/50 bg-[#fff3cf] text-[#7c5307]'
                  }`}
                >
                  <Music className="h-4 w-4" />
                  <span>Música: {hud.musicMuted ? 'No' : 'Sí'}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleMute}
                  className={`font-display flex items-center justify-center gap-1.5 rounded-2xl border-2 py-2.5 text-sm font-bold transition-colors ${
                    hud.muted
                      ? 'border-[#1f3557]/20 bg-[#ebe5d8] text-[#6f7e91]'
                      : 'border-[#2f6fb3]/45 bg-[#e6f2ff] text-[#1f5997]'
                  }`}
                >
                  {hud.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  <span>Sonido: {hud.muted ? 'No' : 'Sí'}</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => setShowThemes(true)}
                className="font-display flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#1f3557]/20 bg-[#fff3cf] py-2.5 text-sm font-bold text-[#1f3557] transition-colors hover:bg-[#ffe8a6]"
              >
                <Palette className="h-4 w-4 text-[#4f8fcb]" />
                <span>Ambiente: {activeThemeMeta.name}</span>
                <span
                  className="h-3 w-3 rounded-full border border-[#1f3557]/30"
                  style={{ backgroundColor: activeThemeMeta.swatch }}
                />
              </button>
              <button
                type="button"
                onClick={onResume}
                className="font-display flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#1f3557] bg-[#f4604a] py-3 text-base font-bold text-white shadow-[0_3px_0_#1f3557] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
              >
                <Play className="h-5 w-5 fill-white" />
                <span>Continuar</span>
              </button>
            </>
          )}

          {isVictory && (
            <button
              type="button"
              onClick={onNextLevel}
              className="font-display flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#1f3557] bg-[#f4604a] py-3 text-base font-bold text-white shadow-[0_3px_0_#1f3557] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
            >
              <span>
                {hud.bossRush
                  ? 'Repetir Sala de Jefes'
                  : hasNext
                    ? 'Siguiente Nivel'
                    : 'Volver a Jugar'}
              </span>
              <ArrowRight className="h-5 w-5" />
            </button>
          )}

          <button
            type="button"
            onClick={onRestart}
            className={`font-display flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#1f3557] py-2.5 text-base font-bold transition-transform hover:-translate-y-0.5 active:translate-y-0.5 ${
              !isPaused && !isVictory
                ? 'bg-[#f4604a] text-white shadow-[0_3px_0_#1f3557]'
                : 'bg-white text-[#1f3557]'
            }`}
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reintentar</span>
          </button>

          <button
            type="button"
            onClick={onTitle}
            className="font-display flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#1f3557]/20 bg-[#efe8da] py-2.5 text-sm font-bold text-[#1f3557] transition-colors hover:bg-[#e4dac6]"
          >
            <Home className="h-4 w-4" />
            <span>Inicio</span>
          </button>
        </div>
      </div>

      {showThemes && isPaused && (
        <EnvironmentModal
          currentTheme={hud.environmentTheme}
          onSelect={onSelectEnvironment}
          onClose={() => setShowThemes(false)}
        />
      )}
    </div>
  );
}
