import { Suspense, useEffect } from 'react';
import { BattleworldMap2D } from './components/map/BattleworldMap2D';
import { TopBar } from './components/ui/TopBar';
import { RegionDetailPanel } from './components/ui/RegionDetailPanel';
import { CharacterViewerModal } from './components/ui/CharacterViewerModal';
import { DomainLegend } from './components/ui/DomainLegend';
import { QuizModal } from './components/ui/QuizModal';
import { IntroOverlay } from './components/ui/IntroOverlay';
import { OnomatopoeiaBurst } from './components/ui/OnomatopoeiaBurst';
import { useBattleworldStore } from './store/useBattleworldStore';

export function App() {
  const selectedCharacterId = useBattleworldStore((s) => s.selectedCharacterId);
  const selectedRegionId = useBattleworldStore((s) => s.selectedRegionId);
  const quizOpen = useBattleworldStore((s) => s.quizOpen);
  const legendOpen = useBattleworldStore((s) => s.legendOpen);
  const selectCharacter = useBattleworldStore((s) => s.selectCharacter);
  const selectRegion = useBattleworldStore((s) => s.selectRegion);
  const setQuizOpen = useBattleworldStore((s) => s.setQuizOpen);
  const setLegendOpen = useBattleworldStore((s) => s.setLegendOpen);

  // Keyboard accessibility: Esc closes active modal or panel
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (selectedCharacterId) {
        selectCharacter(null);
      } else if (quizOpen) {
        setQuizOpen(false);
      } else if (selectedRegionId) {
        selectRegion(null);
      } else if (legendOpen) {
        setLegendOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    selectedCharacterId,
    selectedRegionId,
    quizOpen,
    legendOpen,
    selectCharacter,
    selectRegion,
    setQuizOpen,
    setLegendOpen,
  ]);

  return (
    <div className="relative w-screen h-screen bg-[#06070b] overflow-hidden">
      <IntroOverlay />
      <TopBar />
      <DomainLegend />

      {/* Interactive 2D Battleworld Map */}
      <main className="w-full h-full">
        <Suspense
          fallback={
            <div className="w-full h-full flex items-center justify-center bg-[#06070b]">
              <div className="px-5 py-3 rounded-xl bg-slate-900 border-2 border-[#D4AF37] font-comic text-2xl text-[#D4AF37] tracking-wider">
                Assembling Battleworld…
              </div>
            </div>
          }
        >
          <BattleworldMap2D />
        </Suspense>
      </main>

      <OnomatopoeiaBurst />
      <RegionDetailPanel />
      <CharacterViewerModal />
      <QuizModal />

      {/* Subtle Controls Hint & Legal Footer */}
      <footer className="fixed bottom-0 inset-x-0 z-10 px-4 py-1.5 bg-black/75 backdrop-blur-sm border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-1 text-[10px] text-slate-400">
        <span>
          Drag to pan • Scroll to zoom • Click any Domain to explore • Esc to close
        </span>
        <span className="text-center">
          Unofficial fan project. Not affiliated with or endorsed by Marvel. Characters and names are
          trademarks of their respective owners.
        </span>
      </footer>
    </div>
  );
}

export default App;
