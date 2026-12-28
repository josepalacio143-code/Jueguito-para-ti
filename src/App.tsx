import { useEffect, useRef, useState } from 'react';
import { GameEngine } from './game/GameEngine';
import { LEVELS } from './game/levels';
import type { CharacterId, HudSnapshot } from './game/types';
import { TitleScreen } from './components/TitleScreen';
import { GameHud } from './components/GameHud';
import { OverlayModal } from './components/OverlayModal';

const INITIAL_HUD: HudSnapshot = {
  mode: 'title',
  levelIndex: 0,
  levelName: LEVELS[0].name,
  totalLevels: LEVELS.length,
  activeCharacter: 'gregorio',
  coins: 0,
  totalCoins: LEVELS[0].coins.length,
  score: 0,
  hearts: 3,
  maxHearts: 3,
  elapsed: 0,
  combo: 0,
  muted: false,
  musicMuted: false,
  progress: 0,
  dashReady: true,
  starsEarned: 0,
  bestScores: Array(LEVELS.length).fill(0),
  bestStars: Array(LEVELS.length).fill(0),
  totalStars: 0,
  unlockedLevels: LEVELS.length,
  selectedOutfit: 'classic',
  selectedOutfitGregorio: 'classic',
  selectedOutfitGisselle: 'classic',
  environmentTheme: 'default',
  powerUps: { shield: false, magnetTimer: 0, tripleJumpTimer: 0 },
  bossRush: false,
  bossRushIndex: 0,
  bossRushTotal: 8,
  bossRushElapsed: 0,
  bossRushNewRecord: false,
  bestBossRushTime: null,
  bossRushWins: 0,
  lastBonkToast: '',
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new GameEngine(container, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const handleSelectCharacter = (id: CharacterId) => {
    engineRef.current?.selectCharacter(id);
  };

  const handleSelectLevel = (idx: number) => {
    engineRef.current?.selectLevel(idx);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#7ec8f2]">
      {/* Isolated WebGL canvas mount container (never re-rendered by React state) */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {hud.mode === 'title' && (
        <TitleScreen
          activeCharacter={hud.activeCharacter}
          levelIndex={hud.levelIndex}
          bestStars={hud.bestStars}
          totalStars={hud.totalStars}
          selectedOutfitGregorio={hud.selectedOutfitGregorio}
          selectedOutfitGisselle={hud.selectedOutfitGisselle}
          environmentTheme={hud.environmentTheme}
          bestBossRushTime={hud.bestBossRushTime}
          muted={hud.muted}
          musicMuted={hud.musicMuted}
          onSelectCharacter={handleSelectCharacter}
          onSelectLevel={handleSelectLevel}
          onSelectOutfit={(id, targetChar) => engineRef.current?.selectOutfit(id, targetChar)}
          onSelectEnvironment={(theme) => engineRef.current?.selectEnvironmentTheme(theme)}
          onStart={() => engineRef.current?.startGame()}
          onStartBossRush={() => engineRef.current?.startBossRush()}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onToggleMusicMute={() => engineRef.current?.toggleMusicMute()}
        />
      )}

      {hud.mode !== 'title' && (
        <GameHud
          hud={hud}
          onSwitchCharacter={() => engineRef.current?.switchCharacter()}
          onTogglePause={() => engineRef.current?.togglePause()}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onToggleMusicMute={() => engineRef.current?.toggleMusicMute()}
          onTouchMove={(x, z) => engineRef.current?.setTouchMove(x, z)}
          onTouchJump={() => engineRef.current?.triggerTouchJump()}
          onTouchDash={() => engineRef.current?.triggerDash()}
        />
      )}

      <OverlayModal
        hud={hud}
        onResume={() => engineRef.current?.togglePause()}
        onRestart={() => engineRef.current?.restartLevel()}
        onNextLevel={() => engineRef.current?.nextLevel()}
        onTitle={() => engineRef.current?.returnToTitle()}
        onSelectEnvironment={(theme) => engineRef.current?.selectEnvironmentTheme(theme)}
        onToggleMute={() => engineRef.current?.toggleMute()}
        onToggleMusicMute={() => engineRef.current?.toggleMusicMute()}
      />
    </div>
  );
}
