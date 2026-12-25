import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { REGIONS, useBattleworldStore } from '../../store/useBattleworldStore';
import { soundEngine } from '../../utils/soundEngine';

export function DomainLegend() {
  const legendOpen = useBattleworldStore((s) => s.legendOpen);
  const setLegendOpen = useBattleworldStore((s) => s.setLegendOpen);
  const selectedRegionId = useBattleworldStore((s) => s.selectedRegionId);
  const selectRegion = useBattleworldStore((s) => s.selectRegion);
  const setHoveredRegion = useBattleworldStore((s) => s.setHoveredRegion);

  return (
    <AnimatePresence>
      {legendOpen && (
        <motion.nav
          initial={{ x: -300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -300, opacity: 0 }}
          aria-label="Battleworld Domains Legend"
          className="fixed z-20 left-3 md:left-4 top-28 sm:top-20 bottom-12 w-64 bg-[#0b0e17]/92 backdrop-blur-md comic-panel-green rounded-xl flex flex-col overflow-hidden"
        >
          <div className="px-3.5 py-2.5 border-b border-slate-800 flex items-center justify-between bg-[#07090f]">
            <span className="font-comic text-lg tracking-wider text-[#D4AF37]">
              Domains ({REGIONS.length})
            </span>
            <button
              onClick={() => setLegendOpen(false)}
              aria-label="Close legend"
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <ul className="flex-1 overflow-y-auto p-2 space-y-1">
            {REGIONS.map((region) => {
              const active = selectedRegionId === region.id;
              return (
                <li key={region.id}>
                  <button
                    onClick={() => {
                      soundEngine.playThunder();
                      selectRegion(region.id, true);
                    }}
                    onMouseEnter={() => setHoveredRegion(region.id)}
                    onMouseLeave={() => setHoveredRegion(null)}
                    onFocus={() => setHoveredRegion(region.id)}
                    onBlur={() => setHoveredRegion(null)}
                    className={`w-full text-left px-2.5 py-1.5 rounded text-xs flex items-center gap-2 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#D4AF37] ${
                      active
                        ? 'bg-[#2E8B57]/40 text-white border border-[#D4AF37]'
                        : 'hover:bg-slate-800/80 text-slate-300'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-sm shrink-0 border border-black"
                      style={{ backgroundColor: region.color }}
                    />
                    <span className="truncate font-medium flex-1">{region.name}</span>
                    <span className="text-[10px] font-mono-tech text-slate-500">
                      D{region.dangerLevel}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
