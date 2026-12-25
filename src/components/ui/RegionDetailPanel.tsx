import { AnimatePresence, motion } from 'framer-motion';
import { Crown, ExternalLink, Flame, ShieldAlert, Sparkles, X } from 'lucide-react';
import { CHARACTERS, REGIONS, useBattleworldStore } from '../../store/useBattleworldStore';
import { soundEngine } from '../../utils/soundEngine';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'history', label: 'History' },
  { id: 'lore', label: 'Lore' },
  { id: 'characters', label: 'Characters' },
  { id: 'events', label: 'Events' },
] as const;

export function RegionDetailPanel() {
  const selectedRegionId = useBattleworldStore((s) => s.selectedRegionId);
  const activeTab = useBattleworldStore((s) => s.activeTab);
  const selectRegion = useBattleworldStore((s) => s.selectRegion);
  const setActiveTab = useBattleworldStore((s) => s.setActiveTab);
  const selectCharacter = useBattleworldStore((s) => s.selectCharacter);

  const region = REGIONS.find((r) => r.id === selectedRegionId);
  const regionCharacters = region
    ? CHARACTERS.filter((c) => region.characterIds.includes(c.id) || c.regionId === region.id)
    : [];

  return (
    <AnimatePresence>
      {region && (
        <motion.aside
          key={region.id}
          initial={{ x: 420, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 420, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 28 }}
          aria-label={`Details for ${region.name}`}
          className="fixed z-30 right-0 md:right-4 bottom-0 md:bottom-12 md:top-20 w-full md:w-[440px] max-h-[76vh] md:max-h-none flex flex-col bg-[#0b0e17]/95 backdrop-blur-md comic-panel rounded-t-2xl md:rounded-xl overflow-hidden"
        >
          {/* Halftone Header */}
          <div
            className="relative p-4 pb-3 border-b-2 border-[#D4AF37]/60 halftone-bg"
            style={{
              backgroundImage: `linear-gradient(135deg, ${region.color}33 0%, rgba(11,14,23,0.95) 85%)`,
            }}
          >
            <button
              onClick={() => {
                soundEngine.playClick();
                selectRegion(null);
              }}
              aria-label="Close domain panel"
              className="absolute top-3 right-3 p-1.5 rounded bg-black/70 hover:bg-red-600 text-slate-200 border border-[#D4AF37]/50 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-[11px] font-mono-tech uppercase tracking-wider text-[#D4AF37]">
              <span
                className="w-3 h-3 rounded-sm border border-black inline-block"
                style={{ backgroundColor: region.color }}
              />
              <span>{region.originReality}</span>
            </div>

            <h2 className="font-comic text-3xl md:text-4xl text-white tracking-wider drop-shadow-[2px_2px_0px_#000] mt-1 pr-8">
              {region.name}
            </h2>
            <p className="text-xs italic text-slate-300 mt-0.5">“{region.tagline}”</p>

            {/* Baron & Danger Meter */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 bg-black/60 px-2.5 py-1 rounded border border-[#2E8B57]/60">
                <Crown className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span className="text-slate-400">Baron:</span>
                <span className="font-semibold text-emerald-300">{region.ruler}</span>
              </div>

              <div
                className="flex items-center gap-1 bg-black/60 px-2.5 py-1 rounded border border-red-500/40"
                title={`Danger Level ${region.dangerLevel} of 5`}
              >
                <ShieldAlert className="w-3.5 h-3.5 text-red-400 mr-0.5" />
                <span className="text-slate-400 mr-1">Danger:</span>
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <Flame
                    key={lvl}
                    className={`w-3.5 h-3.5 ${
                      lvl <= region.dangerLevel ? 'text-red-500 fill-red-500' : 'text-slate-700'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Comic Tabs */}
          <div className="flex border-b-2 border-slate-800 bg-[#07090f] px-2 pt-2 gap-1 overflow-x-auto">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveTab(tab.id);
                  }}
                  className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wide rounded-t border-t-2 border-x-2 transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#2E8B57] text-white border-[#D4AF37]'
                      : 'bg-slate-900/70 text-slate-400 border-transparent hover:text-white'
                  }`}
                >
                  {tab.label}
                  {tab.id === 'characters' && ` (${regionCharacters.length})`}
                </button>
              );
            })}
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm leading-relaxed text-slate-200">
            {activeTab === 'overview' && (
              <div className="space-y-3">
                <div className="p-2.5 rounded bg-slate-900/80 border border-slate-700/80 text-xs">
                  <span className="text-slate-400 uppercase tracking-wider font-mono-tech">
                    Governing Faction:{' '}
                  </span>
                  <span className="text-[#D4AF37] font-semibold">{region.baronOrFaction}</span>
                </div>
                {region.summary.split('\n\n').map((p, idx) => (
                  <p key={idx} className="text-slate-200">
                    {p}
                  </p>
                ))}
                <div className="pt-2">
                  <a
                    href={region.readMoreUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4AF37] hover:text-amber-300 underline underline-offset-4"
                  >
                    Read more on Marvel Database <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            )}

            {activeTab === 'history' && (
              <div className="space-y-3">
                {region.history.split('\n\n').map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            )}

            {activeTab === 'lore' && (
              <div className="space-y-3">
                {region.lore.split('\n\n').map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            )}

            {activeTab === 'characters' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {regionCharacters.length === 0 ? (
                  <p className="text-slate-400 col-span-2 text-xs">
                    No notable champions recorded in this sector.
                  </p>
                ) : (
                  regionCharacters.map((char) => (
                    <button
                      key={char.id}
                      onClick={() => {
                        soundEngine.playClick();
                        selectCharacter(char.id);
                      }}
                      className="text-left p-2.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 border-2 border-slate-700 hover:border-[#D4AF37] transition-all cursor-pointer group comic-btn flex items-center gap-3"
                    >
                      <img
                        src={char.imageUrl}
                        alt={char.alias}
                        width={320}
                        height={480}
                        loading="lazy"
                        className="w-12 h-[72px] object-cover object-top rounded border border-[#D4AF37]/60 shrink-0 bg-slate-950"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-comic text-base text-white tracking-wide leading-tight truncate">
                          {char.alias}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">{char.name}</div>
                        <div className="mt-1.5 text-[10px] font-mono-tech uppercase text-[#2E8B57] font-bold group-hover:text-[#D4AF37]">
                          View Dossier →
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}

            {activeTab === 'events' && (
              <ul className="space-y-2.5">
                {region.notableEvents.map((ev, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 p-2.5 rounded bg-slate-900/80 border-l-4 border-[#D4AF37]"
                  >
                    <Sparkles className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                    <span className="text-xs md:text-sm text-slate-200">{ev}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
