import React from 'react';
import { Scene } from '../types';
import { Loader2 } from 'lucide-react';

interface BookPageProps {
  scene: Scene;
  pageNumber: number;
  totalPage: number;
}

export const BookPage: React.FC<BookPageProps> = ({ scene, pageNumber, totalPage }) => {
  return (
    <div className="flex flex-col items-center justify-center w-full max-w-2xl mx-auto p-4 sm:p-8 bg-white shadow-2xl border-2 border-stone-300 rounded-sm relative min-h-[600px]">
      
      {/* Header/Title */}
      <div className="w-full border-b-2 border-stone-800 mb-4 pb-2 flex justify-between items-end">
         <h2 className="text-xl sm:text-2xl font-bold text-stone-900 tracking-widest">{scene.title}</h2>
         <span className="text-stone-500 font-serif italic text-sm">Page {pageNumber} / {totalPage}</span>
      </div>

      {/* Image Container */}
      <div className="w-full aspect-[4/3] bg-stone-100 border-2 border-stone-900 mb-6 relative overflow-hidden flex items-center justify-center group">
        {scene.isLoadingImage ? (
          <div className="flex flex-col items-center text-stone-400 animate-pulse">
            <Loader2 className="w-10 h-10 animate-spin mb-2" />
            <span className="text-sm font-serif">Drawing scene...</span>
          </div>
        ) : scene.imageUrl ? (
          <img 
            src={scene.imageUrl} 
            alt={scene.title} 
            className="w-full h-full object-cover filter contrast-125 sepia-[.3]"
          />
        ) : (
          <div className="text-stone-400 italic">Image unavailable</div>
        )}
        
        {/* Corner accents */}
        <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-stone-900"></div>
        <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-stone-900"></div>
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-stone-900"></div>
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-stone-900"></div>
      </div>

      {/* Narrative Text */}
      <div className="w-full bg-stone-50 p-4 border-l-4 border-stone-300">
        <p className="text-lg sm:text-xl text-stone-800 leading-relaxed font-serif text-justify">
          {scene.narrative}
        </p>
      </div>
      
      {/* Decorative footer element */}
      <div className="mt-auto pt-8 w-full flex justify-center">
        <div className="h-1 w-1/3 bg-stone-300 rounded-full"></div>
      </div>
    </div>
  );
};
