import { Crown, Map as MapIcon, Star, X } from 'lucide-react';
import { LEVELS } from '../game/levels';

interface LevelSelectModalProps {
  levelIndex: number;
  bestStars: number[];
  totalStars: number;
  onSelect: (index: number) => void;
  onClose: () => void;
}

export function LevelSelectModal({
  levelIndex,
  bestStars,
  totalStars,
  onSelect,
  onClose,
}: LevelSelectModalProps) {
  return (
    <div
      className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center bg-[#14253d]/55 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-xl flex-col rounded-3xl border-2 border-[#1f3557] bg-[#fffbf2] p-4 shadow-[0_18px_48px_rgba(12,26,48,0.42)] sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-[#1f3557]/15 bg-[#e6f2ff] text-[#2f6fb3]">
              <MapIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold leading-tight text-[#1f3557] sm:text-2xl">
                Elegir Nivel
              </h2>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5c6f89]">
                <Star className="h-3.5 w-3.5 fill-[#ffd147] text-[#b37b0c]" />
                <span>{totalStars}/{LEVELS.length * 3} estrellas · 8 jefes</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar selector de niveles"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#1f3557]/15 bg-white text-[#1f3557] transition-transform hover:scale-105 active:scale-95"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable 17-Level Grid */}
        <div className="grid grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
          {LEVELS.map((lvl, idx) => {
            const active = levelIndex === idx;
            const stars = bestStars[idx] ?? 0;
            const isBoss = Boolean(lvl.boss);

            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => {
                  onSelect(idx);
                  onClose();
                }}
                className={`flex flex-col items-start rounded-2xl border-2 p-2.5 text-left transition-transform active:scale-[0.98] ${
                  active
                    ? 'border-[#1f3557] bg-[#2f6fb3] text-white shadow-[0_3px_0_#1f3557]'
                    : isBoss
                      ? 'border-[#d4971c]/55 bg-[#fff3cf] text-[#5c3d04] hover:bg-[#ffe8a6]'
                      : 'border-[#1f3557]/15 bg-white text-[#1f3557] hover:bg-[#f5efe2]'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span className="font-display flex items-center gap-1 text-sm font-bold leading-none">
                    <span>Nivel {lvl.id}</span>
                    {isBoss && (
                      <Crown
                        className={`h-3.5 w-3.5 ${
                          active ? 'fill-[#ffd147] text-[#ffd147]' : 'fill-[#e09d12] text-[#a36c05]'
                        }`}
                      />
                    )}
                  </span>

                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`h-3 w-3 ${
                          n <= stars
                            ? 'fill-[#ffd147] text-[#b37b0c]'
                            : active
                              ? 'text-white/35'
                              : 'text-[#1f3557]/20'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div
                  className={`mt-1 line-clamp-1 text-xs font-bold leading-snug ${
                    active ? 'text-[#fff7d6]' : isBoss ? 'text-[#7c5307]' : 'text-[#324663]'
                  }`}
                >
                  {lvl.name}
                </div>

                {isBoss && lvl.boss && (
                  <div
                    className={`mt-0.5 line-clamp-1 text-[10px] font-semibold ${
                      active ? 'text-white/85' : 'text-[#9e6208]'
                    }`}
                  >
                    Jefe: {lvl.boss.name}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
