import React from 'react';
import { PatternItem } from '../types';
import ShapeIcon from './ShapeIcon';

interface PatternSlotProps {
  item?: PatternItem | null;
  isTarget?: boolean;
  isSelected?: boolean;
  onClick?: () => void;
  status?: 'empty' | 'filled' | 'correct' | 'incorrect';
}

const PatternSlot: React.FC<PatternSlotProps> = ({ item, isTarget, isSelected, onClick, status = 'filled' }) => {
  
  // Base styles
  let wrapperClass = "relative w-16 h-16 md:w-24 md:h-24 rounded-2xl flex items-center justify-center transition-all duration-300";
  let innerClass = "";

  if (isTarget) {
    if (item) {
       // Target slot FILLED
       wrapperClass += " cursor-pointer hover:scale-105 active:scale-95 shadow-md border-b-4 border-slate-200 bg-white";
       
       if (status === 'correct') {
         wrapperClass += " border-green-400 ring-4 ring-green-200 bg-green-50";
       } else if (status === 'incorrect') {
         wrapperClass += " border-red-400 ring-4 ring-red-200 bg-red-50";
       }

    } else {
       // Target slot EMPTY
       wrapperClass += " bg-slate-100 shadow-inner border-2 border-dashed border-slate-300 cursor-pointer hover:bg-slate-200";
    }
  } else {
    // Static sequence item
    wrapperClass += " bg-white shadow-sm border border-slate-100";
  }

  return (
    <div 
      onClick={onClick}
      className={`
        ${wrapperClass}
        ${status === 'correct' ? 'pop-animation' : ''}
        ${status === 'incorrect' ? 'shake-animation' : ''}
      `}
    >
      {item ? (
        <ShapeIcon shape={item.shape} color={item.color} size={40} className="md:w-14 md:h-14 drop-shadow-sm" />
      ) : (
        <span className="text-slate-300 font-bold text-3xl select-none">?</span>
      )}
    </div>
  );
};

export default PatternSlot;
