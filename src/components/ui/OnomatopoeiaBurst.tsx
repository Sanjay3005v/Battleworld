import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useBattleworldStore } from '../../store/useBattleworldStore';

export function OnomatopoeiaBurst() {
  const popup = useBattleworldStore((s) => s.popup);
  const clearPopup = useBattleworldStore((s) => s.clearPopup);

  useEffect(() => {
    if (!popup) return;
    const t = setTimeout(() => clearPopup(), 1150);
    return () => clearTimeout(t);
  }, [popup, clearPopup]);

  return (
    <div className="fixed inset-0 pointer-events-none z-40 flex items-center justify-center">
      <AnimatePresence>
        {popup && (
          <motion.div
            key={popup.id}
            initial={{ scale: 0.3, rotate: -14, opacity: 0 }}
            animate={{ scale: [0.3, 1.2, 1.05], rotate: [-14, 6, -4], opacity: [0, 1, 1] }}
            exit={{ scale: 1.4, opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="px-6 py-2.5 rounded-xl border-4 border-black shadow-[6px_6px_0px_#000] -translate-y-24"
            style={{ backgroundColor: popup.color }}
          >
            <span className="font-comic text-4xl md:text-5xl text-white tracking-wider drop-shadow-[3px_3px_0px_#000]">
              {popup.text}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
