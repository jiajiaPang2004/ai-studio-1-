
import React, { useState, useCallback } from 'react';
import { GamePhase, StoryState } from './types';
import { INITIAL_HEALTH, INITIAL_MANA, INITIAL_PROMPT } from './constants';
import { generateStorySegment, generateGameImage } from './services/gemini';
import NarrativePanel from './components/NarrativePanel';
import ActionPanel from './components/ActionPanel';
import ToolsPanel from './components/ToolsPanel';
import MusicPlayer from './components/MusicPlayer';

const App: React.FC = () => {
  const [phase, setPhase] = useState<GamePhase>(GamePhase.INTRO);
  
  // Game State
  const [gameState, setGameState] = useState<StoryState>({
    health: INITIAL_HEALTH,
    mana: INITIAL_MANA,
    location: "余杭镇·客栈",
    inventory: ["木剑"],
    narrativeHistory: [],
    bgmMood: "intro" // Start with intro music
  });

  const [chatHistory, setChatHistory] = useState<{ role: string, parts: { text: string }[] }[]>([
    { role: 'user', parts: [{ text: INITIAL_PROMPT }] }
  ]);
  
  const [isGenerating, setIsGenerating] = useState(false);

  // Helper to append image to the latest segment
  const appendImageToLatestSegment = useCallback((imageUrl: string) => {
    setGameState(prev => {
      if (prev.narrativeHistory.length === 0) return prev;
      const newHistory = [...prev.narrativeHistory];
      const lastIndex = newHistory.length - 1;
      newHistory[lastIndex] = {
        ...newHistory[lastIndex],
        imageUrl: imageUrl
      };
      return { ...prev, narrativeHistory: newHistory };
    });
  }, []);

  const startGame = useCallback(async () => {
    // Transition Phase
    setPhase(GamePhase.PLAYING);
    setIsGenerating(true);
    
    // Switch music to Dream/Start mood
    setGameState(prev => ({ ...prev, bgmMood: 'dream' }));

    // Initial generation
    const { segment, healthDelta, manaDelta } = await generateStorySegment(chatHistory, "游戏开始。");
    
    setGameState(prev => ({
      ...prev,
      health: Math.min(100, Math.max(0, prev.health + healthDelta)),
      mana: Math.min(100, Math.max(0, prev.mana + manaDelta)),
      narrativeHistory: [...prev.narrativeHistory, segment],
      bgmMood: segment.bgmMood || 'town'
    }));
    
    // Update chat history for context
    setChatHistory(prev => [
      ...prev,
      { role: 'user', parts: [{ text: "游戏开始。" }] },
      { role: 'model', parts: [{ text: JSON.stringify({ narrative: segment.text, options: segment.options, bgmMood: segment.bgmMood }) }] }
    ]);
    
    setIsGenerating(false);

    // Auto-generate image
    generateGameImage(segment.text).then(url => {
      if (url) appendImageToLatestSegment(url);
    });

  }, [chatHistory, appendImageToLatestSegment]);

  const handleAction = async (choice: string) => {
    setIsGenerating(true);
    
    // Generate text first for quick response
    const { segment, healthDelta, manaDelta } = await generateStorySegment(chatHistory, choice);
    
    setGameState(prev => ({
      ...prev,
      health: Math.min(100, Math.max(0, prev.health + healthDelta)),
      mana: Math.min(100, Math.max(0, prev.mana + manaDelta)),
      narrativeHistory: [...prev.narrativeHistory, segment],
      bgmMood: segment.bgmMood || prev.bgmMood
    }));

    setChatHistory(prev => [
      ...prev,
      { role: 'user', parts: [{ text: choice }] },
      { role: 'model', parts: [{ text: JSON.stringify({ narrative: segment.text, options: segment.options, bgmMood: segment.bgmMood }) }] }
    ]);

    setIsGenerating(false);

    // Auto-generate image in background
    generateGameImage(segment.text).then(url => {
      if (url) appendImageToLatestSegment(url);
    });
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      {/* GLOBAL MUSIC PLAYER - Persists across all screens */}
      <div className="absolute top-4 right-4 z-[9999]">
        <MusicPlayer mood={gameState.bgmMood} />
      </div>

      {phase === GamePhase.INTRO ? (
        <div className="min-h-screen bg-black flex flex-col items-center justify-center relative overflow-hidden">
          {/* Retro Background Pattern */}
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-blue-900/40 to-black"></div>
          
          {/* Crane Decor */}
          <div className="absolute top-10 right-20 opacity-50">
             <svg width="200" height="100" viewBox="0 0 100 50" fill="white" className="blur-sm">
               <path d="M10,10 Q50,0 90,10 Q50,20 10,10" />
             </svg>
          </div>

          <div className="z-10 text-center space-y-12 animate-fade-in-up">
            <div className="space-y-4">
               <h1 className="text-8xl font-serif text-[#c44238] tracking-[1rem] drop-shadow-[0_0_10px_rgba(196,66,56,0.8)]" style={{ fontFamily: '"Noto Serif SC", serif' }}>
                仙剑奇侠传
               </h1>
               <p className="text-2xl text-[#cfa557] font-serif tracking-[0.5rem] mt-4 opacity-80 border-b border-[#cfa557] inline-block pb-2">
                 回响 · ECHOES
               </p>
            </div>
            
            <div className="max-w-lg mx-auto text-stone-400 font-serif leading-8 text-lg">
              <p>仗剑江湖为红颜，</p>
              <p>一曲回响梦千年。</p>
            </div>

            <button 
              onClick={startGame}
              className="group relative px-16 py-4 bg-transparent border border-[#cfa557]/50 hover:border-[#cfa557] transition-all duration-500 rounded-sm cursor-pointer"
            >
              <div className="absolute inset-0 bg-[#cfa557]/10 group-hover:bg-[#cfa557]/20 transition-colors"></div>
              <span className="text-2xl text-[#cfa557] font-serif tracking-widest group-hover:scale-110 inline-block transition-transform duration-300">
                新的故事
              </span>
            </button>
          </div>
          
          <div className="absolute bottom-4 text-stone-600 text-xs">
            Powered by Gemini 2.5 • Original Game © Softstar
          </div>
        </div>
      ) : (
        <div className="flex h-screen w-screen overflow-hidden bg-[#2c1810]">
          {/* Main Game Area */}
          <div className="flex-1 flex flex-col h-full max-w-6xl mx-auto shadow-[0_0_50px_rgba(0,0,0,0.5)] relative border-x border-[#5d4037]">
            <div className="flex-1 flex overflow-hidden">
              {/* Narrative Column */}
              <div className="flex-[2] flex flex-col bg-[#f4f1ea] relative">
                 {/* Header */}
                 <div className="h-14 bg-[#3e2723] border-b border-[#5d4037] flex items-center justify-between px-6 shrink-0 shadow-md z-10">
                   <div className="flex items-center space-x-4">
                     <span className="font-serif font-bold text-[#cfa557] text-xl tracking-widest">仙剑奇侠传</span>
                   </div>
                   <span className="text-sm text-[#d7ccc8] font-mono border border-[#5d4037] px-3 py-1 rounded bg-[#2c1810]">
                     {gameState.location}
                   </span>
                 </div>
                 
                 <NarrativePanel 
                   history={gameState.narrativeHistory} 
                   isGenerating={isGenerating} 
                 />
                 
                 <ActionPanel 
                   options={gameState.narrativeHistory.length > 0 ? gameState.narrativeHistory[gameState.narrativeHistory.length - 1].options : []}
                   onChoose={handleAction}
                   disabled={isGenerating}
                 />
              </div>

              {/* Tools Column */}
              <div className="flex-1 w-80 shrink-0 border-l border-[#8b5a2b]">
                 <ToolsPanel 
                   health={gameState.health} 
                   mana={gameState.mana}
                   inventory={gameState.inventory}
                   currentContext={gameState.narrativeHistory.length > 0 ? gameState.narrativeHistory[gameState.narrativeHistory.length - 1].text : ""}
                 />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
