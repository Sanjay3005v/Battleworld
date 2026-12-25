import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import { useBattleworldStore } from '../../store/useBattleworldStore';

export function IntroOverlay() {
  const introComplete = useBattleworldStore((s) => s.introComplete);
  const completeIntro = useBattleworldStore((s) => s.completeIntro);
  const [phase, setPhase] = useState<'dark' | 'crackle' | 'title'>('dark');

  useEffect(() => {
    if (introComplete) return;
    const t1 = setTimeout(() => setPhase('crackle'), 500);
    const t2 = setTimeout(() => setPhase('title'), 1400);
    const t3 = setTimeout(() => completeIntro(), 3800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [introComplete, completeIntro]);

  return (
    <AnimatePresence>
      {!introComplete && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.7 } }}
          className="fixed inset-0 z-50 bg-[#040508] flex flex-col items-center justify-center overflow-hidden"
        >
          {/* Energy Crackle */}
          {phase !== 'dark' && (
            <motion.div
              initial={{ scale: 0.2, opacity: 0 }}
              animate={{ scale: [0.4, 1.4, 1.1], opacity: [0, 1, 0.45] }}
              transition={{ duration: 0.9 }}
              className="absolute w-96 h-96 rounded-full bg-radial from-emerald-500/40 via-[#2E8B57]/20 to-transparent blur-2xl pointer-events-none"
            />
          )}

          {phase === 'crackle' && (
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: [0.8, 1.3, 0.9], opacity: [0, 1, 0] }}
              transition={{ duration: 0.8 }}
              className="text-[#2E8B57]"
            >
              <Zap className="w-24 h-24 stroke-[2.5] drop-shadow-[0_0_25px_#2E8B57]" />
            </motion.div>
          )}

          {phase === 'title' && (
            <motion.div
              initial={{ scale: 0.75, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 18 }}
              className="text-center px-6 relative z-10"
            >
              <div className="text-xs md:text-sm font-mono-tech uppercase tracking-[0.35em] text-[#2E8B57] mb-2">
                Secret Wars • Patchwork Planet
              </div>
              <h1 className="font-comic text-5xl sm:text-7xl md:text-8xl text-[#D4AF37] tracking-wider drop-shadow-[4px_4px_0px_#000]">
                ALL HAIL GOD DOOM
              </h1>
              <p className="text-slate-400 text-xs md:text-sm mt-3 tracking-wide">
                Assembling the Atlas of Battleworld…
              </p>
            </motion.div>
          )}

          <button
            onClick={completeIntro}
            className="absolute bottom-8 right-8 px-4 py-2 rounded bg-slate-900/90 hover:bg-[#2E8B57] text-xs font-bold uppercase tracking-wider text-slate-200 border border-[#D4AF37]/60 cursor-pointer transition-colors"
          >
            Skip Intro →
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
