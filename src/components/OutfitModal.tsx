import { useState } from 'react';
import {
  Anchor,
  Bird,
  Check,
  ChefHat,
  Cog,
  Compass,
  Crown,
  Gift,
  Landmark,
  Lock,
  Pyramid,
  Rocket,
  Shield,
  Sparkles,
  Star,
  Sun,
  Swords,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import {
  CHARACTERS,
  OUTFITS,
  type CharacterId,
  type OutfitAccessory,
  type OutfitId,
} from '../game/types';

interface OutfitModalProps {
  activeCharacter: CharacterId;
  totalStars: number;
  selectedOutfitGregorio: OutfitId;
  selectedOutfitGisselle: OutfitId;
  onSelect: (id: OutfitId, targetChar: CharacterId) => void;
  onClose: () => void;
}

function renderAccessoryIcon(accessory: OutfitAccessory, lightInk: boolean) {
  const cls = lightInk ? 'h-6 w-6 text-white drop-shadow-sm' : 'h-6 w-6 text-[#1f3557]';
  switch (accessory) {
    case 'chicken':
      return <Bird className="h-6 w-6 text-[#dc2626]" />;
    case 'crown':
      return <Crown className="h-6 w-6 fill-[#fff7d1] text-[#8a5705]" />;
    case 'wizard_hat':
    case 'forest_hat':
      return <Sparkles className={cls} />;
    case 'knight_helm':
      return <Shield className={cls} />;
    case 'astro_helm':
      return <Rocket className="h-6 w-6 text-[#0284c7]" />;
    case 'sun_hat':
      return <Sun className={cls} />;
    case 'explorer_hat':
      return <Compass className={cls} />;
    case 'pirate_hat':
      return <Anchor className={cls} />;
    case 'hero_mask':
      return <Zap className={cls} />;
    case 'ninja_band':
      return <Swords className={cls} />;
    case 'cap':
      return <Trophy className={cls} />;
    case 'christmas':
      return <Gift className={cls} />;
    case 'western':
      return <Star className="h-6 w-6 fill-[#fde047] text-[#78350f]" />;
    case 'egyptian':
      return <Pyramid className="h-6 w-6 text-[#1e3a8a]" />;
    case 'roman':
      return <Landmark className={cls} />;
    case 'chef':
      return <ChefHat className="h-6 w-6 text-[#e11d48]" />;
    case 'steampunk':
      return <Cog className={cls} />;
    default:
      return <Star className={cls} />;
  }
}

export function OutfitModal({
  activeCharacter,
  totalStars,
  selectedOutfitGregorio,
  selectedOutfitGisselle,
  onSelect,
  onClose,
}: OutfitModalProps) {
  const [tabChar, setTabChar] = useState<CharacterId>(activeCharacter);
  const isFemale = tabChar === 'gisselle';
  const currentOutfitId = isFemale ? selectedOutfitGisselle : selectedOutfitGregorio;
  const currentOutfit = OUTFITS.find((o) => o.id === currentOutfitId) ?? OUTFITS[0];
  const unlockedCount = OUTFITS.filter((o) => totalStars >= o.starsRequired).length;

  return (
    <div className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center bg-[#14253d]/55 p-3 sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-xl flex-col rounded-3xl border-2 border-[#1f3557] bg-[#fffbf2] p-4 shadow-[0_18px_48px_rgba(12,26,48,0.42)] sm:p-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Crown className="h-6 w-6 shrink-0 fill-[#ffd147] text-[#b37b0c]" />
            <div>
              <h2 className="font-display text-xl font-bold leading-tight text-[#1f3557] sm:text-2xl">
                Trajes y Coronas
              </h2>
              <p className="flex items-center gap-1 text-xs font-semibold text-[#5a6c85]">
                <Star className="h-3.5 w-3.5 fill-[#ffd147] text-[#b37b0c]" />
                <span className="font-display font-bold tabular-nums text-[#1f3557]">
                  {totalStars}/51
                </span>
                <span>· {unlockedCount}/{OUTFITS.length} desbloqueados</span>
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

        {/* Character Tabs */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          {(['gregorio', 'gisselle'] as CharacterId[]).map((id) => {
            const char = CHARACTERS[id];
            const active = tabChar === id;
            const equippedMeta =
              OUTFITS.find(
                (o) =>
                  o.id === (id === 'gregorio' ? selectedOutfitGregorio : selectedOutfitGisselle),
              ) ?? OUTFITS[0];
            const equippedLabel =
              id === 'gisselle' ? equippedMeta.femaleName : equippedMeta.maleName;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTabChar(id)}
                className={`flex items-center gap-2.5 rounded-2xl border-2 px-3 py-2 text-left transition-all ${
                  active
                    ? id === 'gisselle'
                      ? 'border-[#1f3557] bg-[#ffe4ec] text-[#1f3557] shadow-sm'
                      : 'border-[#1f3557] bg-[#dceeff] text-[#1f3557] shadow-sm'
                    : 'border-[#1f3557]/15 bg-white text-[#52657f] hover:border-[#1f3557]/40'
                }`}
              >
                <div
                  className="h-9 w-9 shrink-0 overflow-hidden rounded-full border-2"
                  style={{
                    borderColor: active ? char.accentColor : 'rgba(31,53,87,0.2)',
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
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold leading-tight">
                    {char.name}
                  </div>
                  <div className="truncate text-[11px] font-semibold opacity-80">
                    {equippedLabel}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* 21-Outfit Scrollable Grid */}
        <div className="mt-3 grid max-h-[52vh] grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3">
          {OUTFITS.map((outfit) => {
            const unlocked = totalStars >= outfit.starsRequired;
            const equipped = currentOutfitId === outfit.id;
            const label = isFemale ? outfit.femaleName : outfit.maleName;
            const desc = isFemale ? outfit.femaleDesc : outfit.maleDesc;
            const isLightSwatch =
              outfit.id === 'chicken_suit' ||
              outfit.id === 'astronaut' ||
              outfit.id === 'gold_crown' ||
              outfit.id === 'knight' ||
              outfit.id === 'chef' ||
              outfit.id === 'egyptian';

            return (
              <button
                key={outfit.id}
                type="button"
                disabled={!unlocked}
                title={desc}
                onClick={() => unlocked && onSelect(outfit.id, tabChar)}
                className={`relative flex flex-col items-center rounded-2xl border-2 px-2.5 py-2.5 text-center transition-all ${
                  equipped
                    ? 'border-[#1f3557] bg-[#fff0c2] shadow-sm'
                    : unlocked
                      ? 'border-[#1f3557]/15 bg-white hover:border-[#1f3557]/45'
                      : 'cursor-not-allowed border-[#1f3557]/10 bg-[#efe8da]/75 opacity-75'
                }`}
              >
                <span className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#64768f]">
                  {outfit.theme}
                </span>

                <div
                  className="mb-1.5 flex h-12 w-12 items-center justify-center rounded-full border-2 shadow-inner"
                  style={{
                    backgroundColor: outfit.swatch,
                    borderColor: outfit.accent,
                  }}
                >
                  {unlocked ? (
                    renderAccessoryIcon(outfit.accessory, !isLightSwatch)
                  ) : (
                    <Lock className="h-5 w-5 text-[#1f3557]/80" />
                  )}
                </div>

                <span className="font-display text-xs font-bold leading-tight text-[#1f3557]">
                  {label}
                </span>

                <div className="mt-1 flex items-center gap-0.5 text-[11px] font-bold">
                  {equipped ? (
                    <span className="flex items-center gap-0.5 text-[#1e7a52]">
                      <Check className="h-3 w-3" />
                      Puesto
                    </span>
                  ) : outfit.starsRequired === 0 ? (
                    <span className="text-[#2563eb]">Gratis</span>
                  ) : unlocked ? (
                    <span className="text-[#5c6f89]">Disponible</span>
                  ) : (
                    <span className="flex items-center gap-0.5 text-[#8a610c]">
                      <Star className="h-3 w-3 fill-[#ffd147] text-[#b37b0c]" />
                      {outfit.starsRequired}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Outfit Preview Footer */}
        <div className="mt-3 rounded-2xl border border-[#1f3557]/12 bg-[#f6efe0] px-3 py-2 text-center">
          <p className="text-xs font-bold text-[#1f3557]">
            {isFemale ? currentOutfit.femaleName : currentOutfit.maleName}:{' '}
            <span className="font-medium text-[#4d6078]">
              {isFemale ? currentOutfit.femaleDesc : currentOutfit.maleDesc}
            </span>
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-[#64768f]">
            Cada uno guarda su propio traje y cambia al instante en 3D.
          </p>
        </div>
      </div>
    </div>
  );
}
