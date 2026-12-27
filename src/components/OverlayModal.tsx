import { Home, Play, RotateCcw, Star, ArrowRight } from 'lucide-react';
import { CHARACTERS, type HudSnapshot } from '../game/types';

interface OverlayModalProps {
  hud: HudSnapshot;
  onResume: () => void;
  onRestart: () => void;
  onNextLevel: () => void;
  onTitle: () => void;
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
}: OverlayModalProps) {
  if (hud.mode !== 'paused' && hud.mode !== 'victory' && hud.mode !== 'gameover') {
    return null;
  }

  const isVictory = hud.mode === 'victory';
  const isPaused = hud.mode === 'paused';
  const hasNext = hud.levelIndex < hud.totalLevels - 1;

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
              ? hasNext
                ? '¡Nivel Completado!'
                : '¡Aventura Completada!'
              : '¡Buen intento!'}
        </h2>
        <p className="mt-1 text-sm font-medium text-[#5c6f89]">
          {isVictory && !hasNext
            ? '¡Derrotaste a los 6 reyes y conquistaste las nubes!'
            : hud.levelName}
        </p>

        {/* Stars earned on victory */}
        {isVictory && (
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

        {/* Actions */}
        <div className="mt-6 flex w-full flex-col gap-2.5">
          {isPaused && (
            <button
              type="button"
              onClick={onResume}
              className="font-display flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#1f3557] bg-[#f4604a] py-3 text-base font-bold text-white shadow-[0_3px_0_#1f3557] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
            >
              <Play className="h-5 w-5 fill-white" />
              <span>Continuar</span>
            </button>
          )}

          {isVictory && (
            <button
              type="button"
              onClick={onNextLevel}
              className="font-display flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#1f3557] bg-[#f4604a] py-3 text-base font-bold text-white shadow-[0_3px_0_#1f3557] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
            >
              <span>{hasNext ? 'Siguiente Nivel' : 'Volver a Jugar'}</span>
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
    </div>
  );
}
