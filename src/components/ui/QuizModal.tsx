import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, X } from 'lucide-react';
import { REGIONS, useBattleworldStore } from '../../store/useBattleworldStore';
import { soundEngine } from '../../utils/soundEngine';

interface Question {
  prompt: string;
  options: { label: string; domainId: string }[];
}

const QUESTIONS: Question[] = [
  {
    prompt: 'When trouble breaks out at your border, what is your first instinct?',
    options: [
      { label: 'Rally a team of heroes and defend the innocent', domainId: 'arcadia' },
      { label: 'Outsmart everyone from a hidden high-tech lab', domainId: 'technopolis' },
      { label: 'Charge straight in—might makes right!', domainId: 'greenland' },
      { label: 'Slip into the shadows and gather intel', domainId: 'timely' },
    ],
  },
  {
    prompt: 'Pick your ideal headquarters:',
    options: [
      { label: 'An emerald spire overlooking all of creation', domainId: 'doomstadt' },
      { label: 'A misty mountain monastery of ancient masters', domainId: 'kun-lun' },
      { label: 'A retro suburban mansion with a secret hangar', domainId: 'westchester' },
      { label: 'A neon-lit rooftop overlooking bounty markets', domainId: 'killville' },
    ],
  },
  {
    prompt: 'Which hazard could you actually tolerate?',
    options: [
      { label: 'Swinging between webbed skyscrapers', domainId: 'spider-island' },
      { label: 'Dodging floating crystal islands and mad wizards', domainId: 'weirdworld' },
      { label: 'Guarding a freezing wall against endless hordes', domainId: 'the-shield' },
      { label: 'Navigating fused streets where two cities collide', domainId: 'manhattan' },
    ],
  },
  {
    prompt: 'What is your preferred tool of survival?',
    options: [
      { label: 'Powered exo-armor and clean arc-reactor tech', domainId: 'yinsen-city' },
      { label: 'Chivalric steel, honor, and a royal oath', domainId: 'higher-avalon' },
      { label: 'Eldritch sorcery and a glowing blade', domainId: 'limbo' },
      { label: 'A six-shooter and frontier grit', domainId: 'valley-of-doom' },
    ],
  },
  {
    prompt: 'How do you feel about God Emperor Doom’s law?',
    options: [
      { label: 'Order is everything—serve the throne!', domainId: 'utopolis' },
      { label: 'Smile politely while cloning a backup plan', domainId: 'bar-sinister' },
      { label: 'Question it quietly and search for the truth', domainId: 'manhattan' },
      { label: 'Laws don’t reach out past the cosmic ruins', domainId: 'new-xandar' },
    ],
  },
];

export function QuizModal() {
  const quizOpen = useBattleworldStore((s) => s.quizOpen);
  const setQuizOpen = useBattleworldStore((s) => s.setQuizOpen);
  const selectRegion = useBattleworldStore((s) => s.selectRegion);

  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [resultId, setResultId] = useState<string | null>(null);

  const handleAnswer = (domainId: string) => {
    soundEngine.playClick();
    const nextScores = { ...scores, [domainId]: (scores[domainId] || 0) + 1 };
    setScores(nextScores);

    if (step + 1 < QUESTIONS.length) {
      setStep(step + 1);
    } else {
      const winner = Object.entries(nextScores).sort((a, b) => b[1] - a[1])[0]?.[0] || 'doomstadt';
      setResultId(winner);
    }
  };

  const resetAndClose = () => {
    setStep(0);
    setScores({});
    setResultId(null);
    setQuizOpen(false);
  };

  const resultRegion = resultId ? REGIONS.find((r) => r.id === resultId) : null;

  return (
    <AnimatePresence>
      {quizOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={resetAndClose}
        >
          <motion.div
            initial={{ scale: 0.92, y: 16 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.92, y: 16 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg bg-[#0b0e17] comic-panel rounded-xl p-6"
          >
            <button
              onClick={resetAndClose}
              aria-label="Close quiz"
              className="absolute top-3 right-3 p-1.5 rounded bg-black/70 hover:bg-red-600 text-slate-200 border border-[#D4AF37]/50 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-xs font-mono-tech uppercase text-[#2E8B57] tracking-widest">
              Battleworld Survival Assessment
            </div>
            <h2 className="font-comic text-3xl text-[#D4AF37] tracking-wider mt-0.5">
              Which Domain Would You Survive In?
            </h2>

            {!resultRegion ? (
              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-400 font-mono-tech">
                  <span>
                    Question {step + 1} of {QUESTIONS.length}
                  </span>
                  <div className="w-32 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#2E8B57] transition-all"
                      style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }}
                    />
                  </div>
                </div>

                <p className="text-base font-semibold text-white">{QUESTIONS[step].prompt}</p>

                <div className="space-y-2">
                  {QUESTIONS[step].options.map((opt) => (
                    <button
                      key={opt.label}
                      onClick={() => handleAnswer(opt.domainId)}
                      className="w-full text-left p-3 rounded-lg bg-slate-900 hover:bg-[#2E8B57]/35 border-2 border-slate-700 hover:border-[#D4AF37] text-sm text-slate-200 transition-colors cursor-pointer"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-5 text-center space-y-4">
                <div className="inline-flex p-3 rounded-full bg-[#2E8B57]/25 border-2 border-[#D4AF37]">
                  <Award className="w-8 h-8 text-[#D4AF37]" />
                </div>
                <div>
                  <div className="text-xs uppercase font-mono-tech text-slate-400">
                    Your Assigned Domain
                  </div>
                  <h3 className="font-comic text-4xl text-white tracking-wider mt-1">
                    {resultRegion.name}
                  </h3>
                  <p className="text-xs italic text-amber-300 mt-1">“{resultRegion.tagline}”</p>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {resultRegion.summary.split('\n\n')[0]}
                </p>
                <div className="pt-2 flex justify-center gap-3">
                  <button
                    onClick={() => {
                      soundEngine.playThunder();
                      const targetId = resultRegion.id;
                      resetAndClose();
                      selectRegion(targetId, true);
                    }}
                    className="comic-btn px-5 py-2.5 rounded-lg bg-[#2E8B57] hover:bg-emerald-600 text-white font-bold text-sm cursor-pointer"
                  >
                    Fly to {resultRegion.name} →
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
