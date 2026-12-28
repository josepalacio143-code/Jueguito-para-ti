import {
  Check,
  Flame,
  Ghost,
  Landmark,
  Palette,
  Pyramid,
  Snowflake,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ENVIRONMENT_THEMES,
  type EnvironmentThemeId,
} from '../game/types';

interface EnvironmentModalProps {
  currentTheme: EnvironmentThemeId;
  onSelect: (theme: EnvironmentThemeId) => void;
  onClose: () => void;
}

function renderThemeIcon(id: EnvironmentThemeId) {
  switch (id) {
    case 'lava':
      return <Flame className="h-6 w-6 text-white drop-shadow-sm" />;
    case 'christmas':
      return <Snowflake className="h-6 w-6 text-[#0369a1]" />;
    case 'halloween':
      return <Ghost className="h-6 w-6 text-[#fdba74]" />;
    case 'roman':
      return <Landmark className="h-6 w-6 text-[#78350f]" />;
    case 'egypt':
      return <Pyramid className="h-6 w-6 text-[#1e3a8a]" />;
    default:
      return <Sparkles className="h-6 w-6 text-white drop-shadow-sm" />;
  }
}

export function EnvironmentModal({
  currentTheme,
  onSelect,
  onClose,
}: EnvironmentModalProps) {
  const activeMeta =
    ENVIRONMENT_THEMES.find((t) => t.id === currentTheme) ?? ENVIRONMENT_THEMES[0];

  return (
    <div className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center bg-[#14253d]/55 p-3 sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col rounded-3xl border-2 border-[#1f3557] bg-[#fffbf2] p-4 shadow-[0_18px_48px_rgba(12,26,48,0.42)] sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Palette className="h-6 w-6 shrink-0 text-[#4f8fcb]" />
            <div>
              <h2 className="font-display text-xl font-bold leading-tight text-[#1f3557] sm:text-2xl">
                Temas del Ambiente
              </h2>
              <p className="text-xs font-semibold text-[#5a6c85]">
                Cambia el estilo visual de todos los niveles al instante.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#1f3557]/15 bg-[#f3ede0] text-[#1f3557] transition-colors hover:bg-[#e5dcc9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {ENVIRONMENT_THEMES.map((theme) => {
            const active = currentTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onSelect(theme.id)}
                className={`flex flex-col items-center rounded-2xl border-2 px-2.5 py-3 text-center transition-all ${
                  active
                    ? 'border-[#1f3557] bg-[#fff0c2] shadow-sm'
                    : 'border-[#1f3557]/15 bg-white hover:border-[#1f3557]/45'
                }`}
              >
                <div
                  className="mb-2 flex h-12 w-12 items-center justify-center rounded-full border-2 shadow-inner"
                  style={{
                    backgroundColor: theme.swatch,
                    borderColor: theme.accent,
                  }}
                >
                  {renderThemeIcon(theme.id)}
                </div>

                <span className="font-display text-xs font-bold leading-tight text-[#1f3557]">
                  {theme.name}
                </span>

                <span className="mt-1 flex items-center gap-0.5 text-[11px] font-bold">
                  {active ? (
                    <span className="flex items-center gap-0.5 text-[#1e7a52]">
                      <Check className="h-3 w-3" />
                      Activo
                    </span>
                  ) : (
                    <span className="text-[#5c6f89]">Elegir</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-3 rounded-2xl border border-[#1f3557]/12 bg-[#f6efe0] px-3 py-2 text-center">
          <p className="text-xs font-bold text-[#1f3557]">
            {activeMeta.name}:{' '}
            <span className="font-medium text-[#4d6078]">{activeMeta.desc}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
