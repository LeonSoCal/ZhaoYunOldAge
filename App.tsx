import React, { useState, useEffect, useCallback } from 'react';
import { generateStoryScript, generateSceneImage } from './services/geminiService';
import { Scene, AppState } from './types';
import { BookPage } from './components/BookPage';
import { ChevronLeft, ChevronRight, BookOpen, RefreshCw, RotateCcw } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [currentSceneIndex, setCurrentSceneIndex] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const startStoryGeneration = useCallback(async () => {
    setAppState(AppState.GENERATING_SCRIPT);
    setErrorMsg(null);
    setScenes([]);
    setCurrentSceneIndex(0);

    try {
      const scriptData = await generateStoryScript();
      
      const initialScenes: Scene[] = scriptData.map((item, index) => ({
        ...item,
        id: index,
        isLoadingImage: true,
        imageUrl: undefined
      }));

      setScenes(initialScenes);
      setAppState(AppState.GENERATING_IMAGES);

      // Trigger image generation for all scenes in parallel but handle updates individually
      // To avoid rate limits or overwhelming the UI, we can do them sequentially or in small batches.
      // For simplicity and effect, let's do them one by one or just start them all.
      // Given potential rate limits on flash-image, let's chain them or use a small concurrency.
      // We will just trigger them all and let the promises settle, as flash-image is fast.
      
      initialScenes.forEach(async (scene) => {
        try {
            const imageUrl = await generateSceneImage(scene.imagePrompt);
            setScenes(prev => prev.map(s => s.id === scene.id ? { ...s, imageUrl, isLoadingImage: false } : s));
        } catch (err) {
            console.error(`Failed to generate image for scene ${scene.id}`, err);
            setScenes(prev => prev.map(s => s.id === scene.id ? { ...s, isLoadingImage: false } : s));
        }
      });
      
      setAppState(AppState.READY);

    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to generate the legend. Please try again.");
      setAppState(AppState.ERROR);
    }
  }, []);

  const handleNext = () => {
    if (currentSceneIndex < scenes.length - 1) {
      setCurrentSceneIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentSceneIndex > 0) {
      setCurrentSceneIndex(prev => prev - 1);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [scenes.length, currentSceneIndex]); // Depend on scenes length for boundary checks inside handlers if they were inline, but here handlers depend on state

  if (appState === AppState.IDLE || (appState === AppState.GENERATING_SCRIPT && scenes.length === 0)) {
    return (
      <div className="min-h-screen parchment flex flex-col items-center justify-center p-4 text-stone-900">
        <div className="max-w-lg w-full text-center space-y-8">
          <div className="border-4 border-stone-800 p-8 bg-white shadow-2xl">
            <h1 className="text-5xl font-bold mb-2 tracking-tighter">赵云</h1>
            <h2 className="text-2xl font-serif italic mb-8 text-stone-600">The Old General</h2>
            <p className="text-lg mb-8 font-serif leading-relaxed">
              Experience the legendary later years of Zhao Zilong through an AI-generated 
              <span className="font-bold text-stone-800 mx-1">Lianhuanhua</span> 
              (traditional Chinese comic).
            </p>
            
            {appState === AppState.GENERATING_SCRIPT ? (
               <div className="flex flex-col items-center justify-center space-y-4">
                 <div className="w-12 h-12 border-4 border-stone-300 border-t-stone-800 rounded-full animate-spin"></div>
                 <p className="text-stone-500 animate-pulse">Scribing the legend...</p>
               </div>
            ) : (
              <button 
                onClick={startStoryGeneration}
                className="group relative px-8 py-3 bg-stone-900 text-stone-50 font-serif text-xl hover:bg-stone-800 transition-all duration-300 shadow-lg hover:shadow-xl active:translate-y-0.5"
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Open the Book
                </span>
              </button>
            )}
             {errorMsg && <p className="text-red-600 mt-4 font-serif">{errorMsg}</p>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen parchment flex flex-col items-center py-8 px-4 sm:px-6">
      {/* Navigation Header */}
      <header className="w-full max-w-5xl flex justify-between items-center mb-8 border-b-2 border-stone-200 pb-4">
        <div className="flex items-center gap-2 text-stone-800">
          <span className="font-bold text-2xl tracking-widest border-2 border-stone-800 px-2 py-1 bg-stone-900 text-white">三国</span>
          <span className="font-serif text-xl hidden sm:inline">Late Chronicles of Zhao Yun</span>
        </div>
        <button 
          onClick={startStoryGeneration}
          title="Regenerate Story"
          className="p-2 text-stone-500 hover:text-stone-900 hover:bg-stone-200 rounded-full transition-colors"
        >
          <RotateCcw className="w-5 h-5" />
        </button>
      </header>

      {/* Main Book Viewer */}
      <main className="flex-grow w-full flex items-center justify-center relative">
        {scenes.length > 0 && (
            <BookPage 
              scene={scenes[currentSceneIndex]} 
              pageNumber={currentSceneIndex + 1} 
              totalPage={scenes.length} 
            />
        )}
      </main>

      {/* Controls */}
      <footer className="mt-8 w-full max-w-2xl flex items-center justify-between gap-4">
        <button
          onClick={handlePrev}
          disabled={currentSceneIndex === 0}
          className={`
            flex items-center gap-2 px-6 py-3 rounded-sm font-serif text-lg transition-all
            ${currentSceneIndex === 0 
              ? 'opacity-30 cursor-not-allowed text-stone-400' 
              : 'bg-stone-800 text-white shadow-lg hover:bg-stone-700 hover:-translate-x-1'}
          `}
        >
          <ChevronLeft className="w-5 h-5" />
          Previous
        </button>

        <div className="flex gap-1">
          {scenes.map((_, idx) => (
            <div 
              key={idx}
              className={`w-2 h-2 rounded-full transition-colors ${idx === currentSceneIndex ? 'bg-stone-800' : 'bg-stone-300'}`}
            />
          ))}
        </div>

        <button
          onClick={handleNext}
          disabled={currentSceneIndex === scenes.length - 1}
          className={`
            flex items-center gap-2 px-6 py-3 rounded-sm font-serif text-lg transition-all
            ${currentSceneIndex === scenes.length - 1 
              ? 'opacity-30 cursor-not-allowed text-stone-400' 
              : 'bg-stone-800 text-white shadow-lg hover:bg-stone-700 hover:translate-x-1'}
          `}
        >
          Next
          <ChevronRight className="w-5 h-5" />
        </button>
      </footer>
      
      {/* Status Indicator if images are still loading in background */}
      {scenes.some(s => s.isLoadingImage) && appState === AppState.READY && (
         <div className="fixed bottom-4 right-4 bg-white/80 backdrop-blur p-2 rounded shadow border border-stone-200 text-xs text-stone-500 flex items-center gap-2">
            <RefreshCw className="w-3 h-3 animate-spin" />
            Illustrating remaining pages...
         </div>
      )}
    </div>
  );
};

export default App;
