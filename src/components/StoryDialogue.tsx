import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { SpeakerId, StoryLine } from '../game/story';
import { sound } from '../game/audio';

interface StoryDialogueProps {
  lines: StoryLine[];
  characterName?: string;
  onComplete: () => void;
}

function SpeakerPortrait({ speaker, talking }: { speaker: SpeakerId; talking: boolean }) {
  const [talkFrame, setTalkFrame] = useState(0);

  useEffect(() => {
    if (!talking) {
      setTalkFrame(0);
      return;
    }
    const id = window.setInterval(() => setTalkFrame((f) => (f === 0 ? 1 : 0)), 110);
    return () => window.clearInterval(id);
  }, [talking]);

  const bobClass = talking ? (talkFrame === 1 ? '-translate-y-0.5 scale-[1.04]' : 'translate-y-0 scale-100') : '';
  const mouthOpen = talking && talkFrame === 1;

  const portrait = (() => {
    switch (speaker) {
      case 'hero':
        return (
          <svg viewBox="0 0 16 16" className="h-12 w-12 sm:h-14 sm:w-14 shrink-0" shapeRendering="crispEdges">
            <rect width="16" height="16" fill="#18121f" />
            <rect x="3" y="2" width="10" height="5" fill="#12080c" />
            <rect x="4" y="3" width="8" height="4" fill="#822026" />
            <rect x="5" y="3" width="6" height="2" fill="#a83238" />
            <rect x="2" y="7" width="12" height="8" fill="#5e161b" />
            <rect x="3" y="7" width="10" height="8" fill="#822026" />
            <rect x="5" y="6" width="6" height="4" fill="#09060d" />
            <rect x="6" y={mouthOpen ? 8 : 9} width="4" height={mouthOpen ? 2 : 1} fill={mouthOpen ? '#f3c39e' : '#e8a87c'} />
            <rect x="7" y="10" width="2" height="5" fill="#18141c" />
          </svg>
        );
      case 'spirit':
        return (
          <svg viewBox="0 0 16 16" className="h-12 w-12 sm:h-14 sm:w-14 shrink-0" shapeRendering="crispEdges">
            <rect width="16" height="16" fill="#091626" />
            <rect x="4" y="2" width="8" height="10" fill="#0284c7" />
            <rect x="5" y="3" width="6" height="8" fill="#38bdf8" />
            <rect x="6" y="4" width="4" height="5" fill="#e0f2fe" />
            <rect x="6" y="6" width="1" height="2" fill="#0c4a6e" />
            <rect x="9" y="6" width="1" height="2" fill="#0c4a6e" />
            {mouthOpen && <rect x="7" y="8" width="2" height="1" fill="#0c4a6e" />}
            <rect x="5" y="12" width="2" height="2" fill="#7dd3fc" />
            <rect x="9" y="12" width="2" height="2" fill="#7dd3fc" />
          </svg>
        );
      case 'minotaur':
        return (
          <svg viewBox="0 0 16 16" className="h-12 w-12 sm:h-14 sm:w-14 shrink-0" shapeRendering="crispEdges">
            <rect width="16" height="16" fill="#1c0d09" />
            <rect x="1" y="2" width="3" height="3" fill="#fef3c7" />
            <rect x="12" y="2" width="3" height="3" fill="#fef3c7" />
            <rect x="3" y="4" width="10" height="9" fill="#7c2d12" />
            <rect x="4" y="5" width="8" height="6" fill="#9a3412" />
            <rect x="5" y="7" width="2" height="2" fill="#facc15" />
            <rect x="9" y="7" width="2" height="2" fill="#facc15" />
            <rect x="6" y="11" width="4" height={mouthOpen ? 3 : 2} fill={mouthOpen ? '#1c0d09' : '#f59e0b'} />
          </svg>
        );
      case 'necromancer':
        return (
          <svg viewBox="0 0 16 16" className="h-12 w-12 sm:h-14 sm:w-14 shrink-0" shapeRendering="crispEdges">
            <rect width="16" height="16" fill="#14091a" />
            <rect x="3" y="2" width="10" height="12" fill="#581c3a" />
            <rect x="4" y="3" width="8" height="6" fill="#7f1d1d" />
            <rect x="5" y="5" width="6" height="5" fill="#09030f" />
            <rect x="6" y="7" width="1" height="2" fill={mouthOpen ? '#fef08a' : '#facc15'} />
            <rect x="9" y="7" width="1" height="2" fill={mouthOpen ? '#fef08a' : '#facc15'} />
          </svg>
        );
      case 'golem':
        return (
          <svg viewBox="0 0 16 16" className="h-12 w-12 sm:h-14 sm:w-14 shrink-0" shapeRendering="crispEdges">
            <rect width="16" height="16" fill="#0f1017" />
            <rect x="3" y="3" width="10" height="11" fill="#3b333a" />
            <rect x="4" y="2" width="8" height="3" fill="#5c5058" />
            <rect x="5" y="7" width="2" height="2" fill="#f97316" />
            <rect x="9" y="7" width="2" height="2" fill="#f97316" />
            <rect x="6" y="11" width="4" height="2" fill={mouthOpen ? '#fde047' : '#ea580c'} />
          </svg>
        );
      case 'boss':
        return (
          <svg viewBox="0 0 16 16" className="h-12 w-12 sm:h-14 sm:w-14 shrink-0" shapeRendering="crispEdges">
            <rect width="16" height="16" fill="#1a0b0b" />
            <rect x="1" y="1" width="3" height="4" fill="#fde68a" />
            <rect x="12" y="1" width="3" height="4" fill="#fde68a" />
            <rect x="3" y="4" width="10" height="10" fill="#451a03" />
            <rect x="4" y="5" width="8" height="8" fill="#57534e" />
            <rect x="5" y="7" width="2" height="2" fill="#ef4444" />
            <rect x="9" y="7" width="2" height="2" fill="#ef4444" />
            <rect x="5" y="11" width="6" height={mouthOpen ? 3 : 2} fill="#1c1917" />
            <rect x="6" y="11" width="1" height="2" fill="#ffffff" />
            <rect x="9" y="11" width="1" height="2" fill="#ffffff" />
          </svg>
        );
    }
  })();

  return (
    <div className={`transition-transform duration-100 ${bobClass}`}>
      {portrait}
    </div>
  );
}

const SPEAKER_COLORS: Record<SpeakerId, { border: string; name: string }> = {
  hero: { border: 'border-[#c43e44]', name: 'text-rose-300' },
  spirit: { border: 'border-sky-400', name: 'text-cyan-300' },
  minotaur: { border: 'border-amber-500', name: 'text-amber-300' },
  necromancer: { border: 'border-purple-400', name: 'text-purple-300' },
  golem: { border: 'border-orange-400', name: 'text-orange-300' },
  boss: { border: 'border-red-500', name: 'text-red-400' },
};

export function StoryDialogue({ lines, characterName, onComplete }: StoryDialogueProps) {
  const [index, setIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);

  const current = lines[index];
  const fullText = current?.text || '';
  const isTyping = charCount < fullText.length;

  useEffect(() => {
    sound.unlock();
    setCharCount(0);
  }, [index, lines]);

  useEffect(() => {
    if (!isTyping || !current) return;
    const t = window.setInterval(() => {
      setCharCount((c) => Math.min(fullText.length, c + 1));
    }, 34);
    return () => window.clearInterval(t);
  }, [isTyping, fullText, current]);

  // Trigger clean voice blip outside the state updater as each character appears
  useEffect(() => {
    if (!current || charCount <= 0 || charCount > fullText.length) return;
    const ch = fullText[charCount - 1];
    if (!ch || ch === ' ' || ch === '.' || ch === ',' || ch === '!' || ch === '?') return;
    if (charCount % 2 === 1) {
      sound.dialogueBlip(current.speaker);
    }
  }, [charCount, fullText, current]);

  const advance = () => {
    sound.unlock();
    sound.click();
    if (isTyping) {
      setCharCount(fullText.length);
      return;
    }
    if (index + 1 < lines.length) {
      setIndex(index + 1);
    } else {
      onComplete();
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') {
        e.preventDefault();
        e.stopPropagation();
        advance();
      } else if (e.code === 'Escape') {
        e.preventDefault();
        onComplete();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  if (!current) return null;
  const theme = SPEAKER_COLORS[current.speaker];

  return (
    <div className="pointer-events-auto absolute inset-x-0 bottom-3 z-40 flex justify-center px-3 sm:px-6 animate-[fadeIn_0.18s_ease-out]">
      <div
        role="button"
        tabIndex={0}
        onClick={advance}
        className={`relative flex w-full max-w-2xl cursor-pointer items-center gap-3 rounded-[6px] border-[3px] ${theme.border} bg-[#0c1220]/95 p-3 sm:p-3.5 shadow-[inset_0_2px_0_rgba(255,255,255,0.12),0_10px_28px_rgba(0,0,0,0.82)] transition-shadow duration-150 ${
          isTyping ? 'ring-2 ring-amber-300/35' : ''
        }`}
      >
        {/* Animated Talking Pixel Portrait */}
        <div className={`overflow-hidden rounded-[4px] border-2 ${theme.border} bg-black/50 ${isTyping ? 'shadow-[0_0_12px_rgba(251,191,36,0.3)]' : ''}`}>
          <SpeakerPortrait speaker={current.speaker} talking={isTyping} />
        </div>

        {/* Name + Typewriter Dialogue Text */}
        <div className="min-w-0 flex-1 pr-2">
          <div className="flex items-center justify-between gap-2">
            <span className={`font-pixel text-[8px] sm:text-[9px] uppercase ${theme.name}`}>
              {current.speaker === 'hero' && characterName ? characterName : current.name}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                sound.click();
                onComplete();
              }}
              className="cursor-pointer font-rpg text-[10px] text-slate-400 hover:text-amber-200 underline underline-offset-2"
            >
              Pular
            </button>
          </div>
          <p className="mt-1.5 min-h-[2.4em] font-rpg text-xs sm:text-sm leading-snug text-slate-100">
            {fullText.slice(0, charCount)}
            {isTyping && <span className="inline-block w-1.5 h-3 ml-0.5 bg-amber-300 align-middle" />}
          </p>
        </div>

        {/* Advance chevron */}
        <div className="flex flex-col items-end justify-end self-end text-amber-300">
          <span className="flex items-center font-pixel text-[7px] animate-pulse">
            {index + 1 < lines.length ? 'PRÓX' : 'JOGAR'}
            <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </div>
  );
}
