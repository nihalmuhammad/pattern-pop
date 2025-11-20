import React, { useState, useEffect, useRef } from 'react';
import { PatternLevel, PatternItem, PlayerInput, ShapeType, ColorType } from './types';
import { FALLBACK_LEVELS } from './constants';
import { generatePatternWithAI, getAIHint } from './services/gemini';
import PatternSlot from './components/PatternSlot';
import ShapeIcon from './components/ShapeIcon';
import { Sparkles, Trophy, Lightbulb, Volume2, VolumeX, Play, RefreshCw, Bot, Star } from 'lucide-react';

// Simple confetti component
const Confetti = () => {
  const [particles, setParticles] = useState<Array<{id: number, x: number, y: number, color: string}>>([]);

  useEffect(() => {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEEAD'];
    const newParticles = Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: -10 - Math.random() * 20,
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: Math.random() * 0.5
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute w-3 h-3 rounded-full animate-fall"
          style={{
            left: `${p.x}%`,
            top: `-20px`,
            backgroundColor: p.color,
            animation: `fall 3s linear forwards ${p.delay}s`
          }}
        />
      ))}
    </div>
  );
};

// Animated Mascot Component
const Mascot = ({ state, message }: { state: 'idle' | 'thinking' | 'happy' | 'error', message?: string | null }) => {
  return (
    <div className="flex flex-col items-center gap-2 transition-all duration-500">
      <div className={`relative w-20 h-20 md:w-24 md:h-24 rounded-full bg-white border-4 border-indigo-500 flex items-center justify-center shadow-xl overflow-hidden
        ${state === 'happy' ? 'animate-bounce' : 'animate-float'}
      `}>
        {state === 'idle' && <Bot size={48} className="text-indigo-500" />}
        {state === 'thinking' && <RefreshCw size={48} className="text-indigo-500 animate-spin" />}
        {state === 'happy' && <Star size={48} className="text-yellow-400 fill-yellow-400" />}
        {state === 'error' && <span className="text-4xl">🤔</span>}
        
        {/* Eyes blinking effect could go here */}
      </div>
      {message && (
        <div className="bg-white px-4 py-2 rounded-xl rounded-t-none border-2 border-t-0 border-indigo-100 shadow-sm -mt-4 pt-4 z-[-1] max-w-[200px] text-center">
          <p className="text-indigo-800 text-sm font-bold font-fredoka">{message}</p>
        </div>
      )}
    </div>
  );
};

export default function App() {
  const [gameStarted, setGameStarted] = useState(false);
  const [currentLevel, setCurrentLevel] = useState<PatternLevel>(FALLBACK_LEVELS[0]);
  const [playerInputs, setPlayerInputs] = useState<PlayerInput[]>([]);
  const [selectedBankItem, setSelectedBankItem] = useState<PatternItem | null>(null);
  const [score, setScore] = useState(0);
  const [levelCount, setLevelCount] = useState(1);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  
  // Bank of shapes available for the user to drag/click
  const [bankItems, setBankItems] = useState<PatternItem[]>([]);

  // Initialize bank items based on current level options + distractors
  useEffect(() => {
    if (!currentLevel || !currentLevel.sequence) return;

    const shapes = Object.values(ShapeType);
    const colors = Object.values(ColorType);
    
    // Safe access for correct items
    const correctItems: PatternItem[] = [];
    currentLevel.targetIndices.forEach(idx => {
      const item = currentLevel.sequence[idx];
      if (item) correctItems.push(item);
    });
    
    // Generate distractors
    const distractors = Array.from({ length: 4 }).map((_, i) => ({
      id: `distractor-${i}`,
      shape: shapes[Math.floor(Math.random() * shapes.length)],
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    // Combine and shuffle
    const allItems = [...correctItems, ...distractors].map(item => ({...item, id: Math.random().toString()}));
    allItems.sort(() => Math.random() - 0.5);
    
    setBankItems(allItems);
    setPlayerInputs([]);
    setIsCorrect(null);
    setShowCelebration(false);
    setHint(null);
    setMistakes(0);
  }, [currentLevel]);

  const handleBankItemClick = (item: PatternItem) => {
    if (isCorrect || !gameStarted) return;
    
    // If sound enabled, simple click sound (simulated via logic later)
    if (selectedBankItem?.id === item.id) {
      setSelectedBankItem(null);
    } else {
      setSelectedBankItem(item);
    }
  };

  const handleSlotClick = (targetIndex: number) => {
    if (!currentLevel.targetIndices.includes(targetIndex)) return;
    if (isCorrect) return;

    if (selectedBankItem) {
      const newInputs = playerInputs.filter(pi => pi.index !== targetIndex);
      newInputs.push({ index: targetIndex, item: selectedBankItem });
      setPlayerInputs(newInputs);
      setSelectedBankItem(null); // Deselect after placing
      
      if (newInputs.length === currentLevel.targetIndices.length) {
        checkSolution(newInputs);
      }
    } else {
      // Remove item if clicked without selection
      setPlayerInputs(playerInputs.filter(pi => pi.index !== targetIndex));
    }
  };

  const checkSolution = (inputs: PlayerInput[]) => {
    const allCorrect = inputs.every(input => {
      const correctItem = currentLevel.sequence[input.index];
      return input.item?.shape === correctItem.shape && input.item?.color === correctItem.color;
    });

    if (allCorrect) {
      setIsCorrect(true);
      setShowCelebration(true);
      setScore(s => s + 100);
      // Reset mistakes for next round
      setMistakes(0);
    } else {
      setIsCorrect(false);
      setMistakes(m => m + 1);
      setTimeout(() => setIsCorrect(null), 1200);
      
      if (mistakes >= 1 && !hint) {
        fetchHint();
      }
    }
  };

  const fetchHint = async () => {
    if (!process.env.API_KEY) {
      setHint("Look at the pattern's colors!");
      return;
    }
    const aiHint = await getAIHint(currentLevel);
    setHint(aiHint);
  };

  const nextLevel = async () => {
    setIsLoadingAI(true);
    setShowCelebration(false); // Hide celebration immediately
    setIsCorrect(null); // Clear state
    
    try {
      const nextLvlCount = levelCount + 1;
      
      // AI Generation
      if (process.env.API_KEY) {
         const difficulty = nextLvlCount < 3 ? 'easy' : nextLvlCount < 6 ? 'medium' : 'hard';
         const newLevel = await generatePatternWithAI(difficulty);
         
         if (newLevel) {
           setCurrentLevel(newLevel);
           setLevelCount(nextLvlCount);
           setIsLoadingAI(false);
           return;
         }
      }
      
      // Fallback
      const nextIdx = nextLvlCount % FALLBACK_LEVELS.length;
      setCurrentLevel(FALLBACK_LEVELS[nextIdx]);
      setLevelCount(nextLvlCount);
      
    } catch (e) {
      console.error("Level transition error:", e);
      // Emergency fallback
      setCurrentLevel(FALLBACK_LEVELS[0]);
    } finally {
      setIsLoadingAI(false);
    }
  };

  const getSlotContent = (index: number) => {
    if (currentLevel.targetIndices.includes(index)) {
      const input = playerInputs.find(pi => pi.index === index);
      return input ? input.item : null;
    }
    return currentLevel.sequence[index];
  };

  // Start Screen
  if (!gameStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-sky-200 to-blue-100 flex items-center justify-center p-4">
        <div className="bg-white p-8 md:p-12 rounded-3xl shadow-2xl max-w-lg w-full text-center border-b-8 border-blue-200 animate-float">
          <div className="mb-8 flex justify-center">
             <div className="bg-pink-500 p-4 rounded-2xl rotate-3 shadow-lg">
                <Sparkles className="text-white w-12 h-12" />
             </div>
          </div>
          <h1 className="text-5xl font-bold text-sky-600 mb-4 tracking-tight font-fredoka">Pattern Pop</h1>
          <p className="text-slate-500 text-xl mb-8 font-medium">Complete the shapes! Can you solve them all?</p>
          
          <button 
            onClick={() => setGameStarted(true)}
            className="w-full bg-green-500 hover:bg-green-600 text-white text-2xl font-bold py-4 rounded-2xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all flex items-center justify-center gap-3"
          >
            <Play className="fill-current" /> Let's Play!
          </button>
        </div>
      </div>
    );
  }

  // Game UI
  return (
    <div className="min-h-screen bg-sky-50 flex flex-col font-fredoka text-slate-800 overflow-x-hidden relative">
      {showCelebration && <Confetti />}
      
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm border-b-4 border-sky-200 px-6 py-3 flex justify-between items-center sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-pink-500 p-2 rounded-xl shadow-sm -rotate-2">
            <Sparkles className="text-white w-5 h-5" />
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-sky-600">Pattern Pop</h1>
        </div>
        
        <div className="flex items-center gap-3">
           <button onClick={() => setSoundEnabled(!soundEnabled)} className="p-2 text-sky-300 hover:text-sky-500 transition">
             {soundEnabled ? <Volume2 size={24} /> : <VolumeX size={24} />}
           </button>
           <div className="bg-amber-100 px-4 py-1.5 rounded-full flex items-center gap-2 border-2 border-amber-300 shadow-sm">
             <Trophy className="text-amber-500 w-5 h-5 fill-amber-500" />
             <span className="font-bold text-amber-700 text-lg">{score}</span>
           </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center p-4 md:p-8 max-w-5xl mx-auto w-full relative z-10">
        
        {/* Mascot & Hint Section */}
        <div className="w-full flex flex-col items-center mb-6 min-h-[140px] justify-end">
          <Mascot 
            state={isLoadingAI ? 'thinking' : isCorrect ? 'happy' : isCorrect === false ? 'error' : 'idle'} 
            message={hint || (isCorrect ? "Great Job!" : isLoadingAI ? "Making a new pattern..." : "What comes next?")}
          />
        </div>

        {/* Game Board */}
        <div className="bg-white p-6 md:p-10 rounded-[2rem] shadow-xl border-b-[12px] border-slate-200 w-full flex flex-col items-center gap-8 mb-8 relative">
           
           {/* Level Indicator */}
           <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-sky-500 text-white px-6 py-1 rounded-full text-sm font-bold border-4 border-white shadow-sm">
             Level {levelCount}
           </div>

           {/* Slots Container */}
           <div className="flex flex-wrap justify-center gap-3 md:gap-6 mt-4">
             {currentLevel.sequence && currentLevel.sequence.map((item, idx) => {
               const isTarget = currentLevel.targetIndices.includes(idx);
               const content = getSlotContent(idx);
               
               let status: 'empty' | 'filled' | 'correct' | 'incorrect' = content ? 'filled' : 'empty';
               if (isTarget && isCorrect === true) status = 'correct';
               if (isTarget && isCorrect === false && playerInputs.find(pi => pi.index === idx)) status = 'incorrect';

               return (
                 <PatternSlot 
                   key={`slot-${idx}`}
                   item={content}
                   isTarget={isTarget}
                   isSelected={false} // Target slots are never "selected" in the bank sense
                   status={status}
                   onClick={() => handleSlotClick(idx)}
                 />
               );
             })}
           </div>
           
           {/* Next Button Overlay (only when correct) */}
           {showCelebration && (
             <div className="mt-4 animate-pop">
               <button 
                onClick={nextLevel}
                disabled={isLoadingAI}
                className="bg-green-500 hover:bg-green-600 text-white px-10 py-4 rounded-2xl font-bold text-2xl shadow-lg hover:shadow-2xl transform hover:-translate-y-1 transition-all flex items-center gap-3 border-b-8 border-green-700 active:border-b-0 active:translate-y-2"
               >
                 {isLoadingAI ? <RefreshCw className="animate-spin" /> : "Next Pattern!"}
               </button>
             </div>
           )}
        </div>

        {/* Shape Bank */}
        <div className={`w-full max-w-3xl transition-opacity duration-300 ${showCelebration ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
           <div className="bg-indigo-50 p-6 rounded-3xl border-4 border-indigo-100 shadow-inner">
             <div className="flex flex-wrap justify-center gap-4">
               {bankItems.map((item) => (
                 <button
                   key={item.id}
                   onClick={() => handleBankItemClick(item)}
                   className={`
                     w-20 h-20 md:w-24 md:h-24 rounded-2xl transition-all duration-200 flex items-center justify-center relative
                     ${selectedBankItem?.id === item.id 
                       ? 'bg-white ring-4 ring-indigo-400 shadow-lg -translate-y-2 z-10' 
                       : 'bg-white shadow-sm hover:shadow-md hover:-translate-y-1 border-b-4 border-indigo-100'}
                   `}
                 >
                   <ShapeIcon shape={item.shape} color={item.color} size={48} className="drop-shadow-md" />
                   {selectedBankItem?.id === item.id && (
                      <div className="absolute -top-2 -right-2 bg-indigo-500 text-white rounded-full p-1">
                        <Sparkles size={12} />
                      </div>
                   )}
                 </button>
               ))}
             </div>
             {!selectedBankItem && !showCelebration && (
               <p className="text-center text-indigo-300 font-bold mt-4 text-lg animate-pulse">Pick a shape!</p>
             )}
             {selectedBankItem && !showCelebration && (
               <p className="text-center text-indigo-500 font-bold mt-4 text-lg">Now tap the empty box!</p>
             )}
           </div>
        </div>
      </main>
    </div>
  );
}
