import { useMemo, useState } from 'react';
import { Compass, HelpCircle, Map, Search, Shuffle, Volume2, VolumeX, X } from 'lucide-react';
import { CHARACTERS, REGIONS, useBattleworldStore } from '../../store/useBattleworldStore';
import { soundEngine } from '../../utils/soundEngine';

export function TopBar() {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);

  const selectRegion = useBattleworldStore((s) => s.selectRegion);
  const selectCharacter = useBattleworldStore((s) => s.selectCharacter);
  const triggerRandomDomain = useBattleworldStore((s) => s.triggerRandomDomain);
  const setQuizOpen = useBattleworldStore((s) => s.setQuizOpen);
  const legendOpen = useBattleworldStore((s) => s.legendOpen);
  const setLegendOpen = useBattleworldStore((s) => s.setLegendOpen);
  const soundMuted = useBattleworldStore((s) => s.soundMuted);
  const toggleMute = useBattleworldStore((s) => s.toggleMute);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { regions: [], characters: [] };
    return {
      regions: REGIONS.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.ruler.toLowerCase().includes(q) ||
          r.tagline.toLowerCase().includes(q)
      ).slice(0, 5),
      characters: CHARACTERS.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.alias.toLowerCase().includes(q) ||
          c.affiliation.toLowerCase().includes(q)
      ).slice(0, 5),
    };
  }, [query]);

  const hasResults = results.regions.length > 0 || results.characters.length > 0;

  return (
    <header className="fixed top-0 inset-x-0 z-30 p-3 md:px-5 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
      {/* Brand Title */}
      <div className="pointer-events-auto flex items-center gap-2.5 bg-[#0b0e17]/90 backdrop-blur-md px-3.5 py-2 rounded-lg comic-panel-green">
        <Compass className="w-6 h-6 text-[#D4AF37] shrink-0" />
        <div>
          <h1 className="font-comic text-xl md:text-2xl text-[#D4AF37] leading-none tracking-wider">
            BATTLEWORLD
          </h1>
          <div className="text-[10px] font-mono-tech uppercase tracking-widest text-emerald-400">
            The Atlas of Doom
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="pointer-events-auto relative w-full sm:w-72 md:w-80 order-3 sm:order-2">
        <div className="flex items-center bg-[#0b0e17]/92 backdrop-blur-md border-2 border-[#D4AF37]/70 rounded-lg px-3 py-1.5 shadow-[3px_3px_0px_#000]">
          <Search className="w-4 h-4 text-[#D4AF37] shrink-0 mr-2" />
          <input
            type="text"
            value={query}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 180)}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search domains or champions…"
            aria-label="Search domains or characters"
            className="w-full bg-transparent text-xs md:text-sm text-white placeholder-slate-400 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {focused && query.trim() && (
          <div className="absolute left-0 right-0 mt-1.5 bg-[#0b0e17]/98 border-2 border-[#D4AF37] rounded-lg shadow-2xl max-h-72 overflow-y-auto z-40">
            {!hasResults ? (
              <div className="p-3 text-xs text-slate-400">No domains or champions matched.</div>
            ) : (
              <div className="divide-y divide-slate-800">
                {results.regions.map((r) => (
                  <button
                    key={r.id}
                    onMouseDown={() => {
                      soundEngine.playThunder();
                      selectRegion(r.id, true);
                      setQuery('');
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-[#2E8B57]/30 flex items-center gap-2.5 cursor-pointer"
                  >
                    <span
                      className="w-3 h-3 rounded-sm shrink-0 border border-black"
                      style={{ backgroundColor: r.color }}
                    />
                    <div>
                      <div className="text-xs font-bold text-white">{r.name}</div>
                      <div className="text-[10px] text-slate-400">Domain • Baron {r.ruler}</div>
                    </div>
                  </button>
                ))}
                {results.characters.map((c) => (
                  <button
                    key={c.id}
                    onMouseDown={() => {
                      soundEngine.playClick();
                      selectRegion(c.regionId, true);
                      selectCharacter(c.id);
                      setQuery('');
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-blue-600/25 flex items-center gap-2.5 cursor-pointer"
                  >
                    <img
                      src={c.imageUrl}
                      alt={c.alias}
                      width={320}
                      height={480}
                      className="w-7 h-10 object-cover object-top rounded shrink-0 border border-[#D4AF37]/60 bg-slate-950"
                    />
                    <div>
                      <div className="text-xs font-bold text-amber-300">{c.alias}</div>
                      <div className="text-[10px] text-slate-400">Champion • {c.name}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="pointer-events-auto flex items-center gap-2 order-2 sm:order-3">
        <button
          onClick={() => {
            soundEngine.playThunder();
            triggerRandomDomain();
          }}
          className="comic-btn px-3 py-1.5 rounded-lg bg-[#2E8B57] hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          title="Spin to a random Domain"
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Random Domain</span>
        </button>

        <button
          onClick={() => {
            soundEngine.playClick();
            setQuizOpen(true);
          }}
          className="comic-btn px-3 py-1.5 rounded-lg bg-[#D4AF37] hover:bg-amber-400 text-black text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          title="Which Domain would you survive in?"
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Survival Quiz</span>
        </button>

        <button
          onClick={() => {
            soundEngine.playClick();
            setLegendOpen(!legendOpen);
          }}
          aria-label="Toggle domain legend"
          className={`comic-btn p-2 rounded-lg text-xs font-bold cursor-pointer ${
            legendOpen ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-200 hover:bg-slate-800'
          }`}
          title="Domain Legend"
        >
          <Map className="w-4 h-4" />
        </button>

        <button
          onClick={() => {
            const nextMuted = !soundMuted;
            toggleMute();
            soundEngine.setMuted(nextMuted);
          }}
          aria-label={soundMuted ? 'Unmute ambient audio' : 'Mute ambient audio'}
          className="comic-btn p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 cursor-pointer"
          title={soundMuted ? 'Enable Ambient Sound' : 'Mute Ambient Sound'}
        >
          {soundMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-[#D4AF37]" />}
        </button>
      </div>
    </header>
  );
}
