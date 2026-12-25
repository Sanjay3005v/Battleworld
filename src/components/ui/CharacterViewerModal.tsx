import { AnimatePresence, motion } from 'framer-motion';
import { Shield, Sparkles, X } from 'lucide-react';
import { CHARACTERS, REGIONS, useBattleworldStore } from '../../store/useBattleworldStore';
import { StatsHexChart } from './StatsHexChart';
import { soundEngine } from '../../utils/soundEngine';

export function CharacterViewerModal() {
  const selectedCharacterId = useBattleworldStore((s) => s.selectedCharacterId);
  const selectCharacter = useBattleworldStore((s) => s.selectCharacter);
  const selectRegion = useBattleworldStore((s) => s.selectRegion);

  const character = CHARACTERS.find((c) => c.id === selectedCharacterId);
  const homeRegion = character ? REGIONS.find((r) => r.id === character.regionId) : null;

  return (
    <AnimatePresence>
      {character && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => selectCharacter(null)}
        >
          <motion.div
            initial={{ scale: 0.92, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.92, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl max-h-[90vh] bg-[#0b0e17] comic-panel rounded-xl overflow-hidden flex flex-col md:flex-row"
          >
            <button
              onClick={() => {
                soundEngine.playClick();
                selectCharacter(null);
              }}
              aria-label="Close character dossier"
              className="absolute top-3 right-3 z-20 p-1.5 rounded bg-black/80 hover:bg-red-600 text-white border border-[#D4AF37]/60 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Left Comic Portrait Showcase (Uniform 320x480 / 2:3 Aspect Ratio) */}
            <div
              className="w-full md:w-[44%] p-6 flex flex-col items-center justify-center relative border-b-2 md:border-b-0 md:border-r-2 border-[#D4AF37]/50 halftone-bg"
              style={{
                backgroundImage: `radial-gradient(circle at 50% 45%, ${character.color}44 0%, #070a12 75%)`,
              }}
            >
              <div className="relative w-52 sm:w-64 aspect-[2/3] rounded-lg overflow-hidden border-[3px] border-[#D4AF37] shadow-[6px_6px_0px_#000] bg-slate-950">
                <img
                  src={character.imageUrl}
                  alt={`${character.alias} (${character.name})`}
                  width={320}
                  height={480}
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-2.5 pt-8">
                  <div className="font-comic text-xl text-white tracking-wider leading-none drop-shadow-[1px_1px_0px_#000]">
                    {character.alias}
                  </div>
                  <div className="text-[11px] font-mono-tech text-[#D4AF37] mt-0.5">
                    {character.name}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Dossier & Stats */}
            <div className="w-full md:w-[56%] p-5 overflow-y-auto space-y-4">
              <div>
                <div className="text-xs font-mono-tech uppercase tracking-wider text-[#D4AF37]">
                  {character.affiliation}
                </div>
                <h2 className="font-comic text-3xl text-white tracking-wider mt-0.5">
                  {character.alias}
                </h2>
                <div className="text-sm text-slate-400">
                  Identity: <span className="text-slate-200 font-medium">{character.name}</span>
                </div>
                {homeRegion && (
                  <button
                    onClick={() => {
                      selectCharacter(null);
                      selectRegion(homeRegion.id, true);
                    }}
                    className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#2E8B57]/25 hover:bg-[#2E8B57]/50 border border-[#2E8B57] text-xs text-emerald-300 cursor-pointer"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    Domain: {homeRegion.name}
                  </button>
                )}
              </div>

              <p className="text-sm text-slate-200 leading-relaxed">{character.bio}</p>

              {/* Powers */}
              <div>
                <div className="text-xs font-mono-tech uppercase text-slate-400 mb-1.5">
                  Known Abilities
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {character.powers.map((pow) => (
                    <span
                      key={pow}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800/90 border border-slate-700 text-xs text-amber-200"
                    >
                      <Sparkles className="w-3 h-3 text-[#D4AF37]" />
                      {pow}
                    </span>
                  ))}
                </div>
              </div>

              {/* Power Grid Hexagon */}
              <div className="pt-1 border-t border-slate-800">
                <div className="text-xs font-mono-tech uppercase text-slate-400 mb-1 text-center">
                  Power Grid (Scale 1–7)
                </div>
                <StatsHexChart stats={character.stats} color={character.color} />
              </div>

              <div className="text-[11px] font-mono-tech text-slate-500 pt-1">
                First Appearance: {character.firstAppearance}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
