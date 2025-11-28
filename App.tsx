import React, { useState, useCallback } from 'react';
import { GamePhase, StoryState } from './types';
import { INITIAL_HEALTH, INITIAL_MANA, INITIAL_PROMPT } from './constants';
import { generateStorySegment, generateGameImage } from './services/gemini';
import NarrativePanel from './components/NarrativePanel';
import ActionPanel from './components/ActionPanel';
import ToolsPanel from './components/ToolsPanel';

const App: React.FC = () => {
  const [phase, setPhase] = useState<GamePhase>(GamePhase.INTRO);
  
  // Game State
  const [gameState, setGameState] = useState<StoryState>({
    health: INITIAL_HEALTH,
    mana: INITIAL_MANA,
    location: "余杭镇·客栈",
    inventory: ["木剑"],
    narrativeHistory: []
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
    setPhase(GamePhase.PLAYING);
    setIsGenerating(true);
    // Initial generation
    const { segment, healthDelta, manaDelta } = await generateStorySegment(chatHistory, "游戏开始。");
    
    setGameState(prev => ({
      ...prev,
      health: Math.min(100, Math.max(0, prev.health + healthDelta)),
      mana: Math.min(100, Math.max(0, prev.mana + manaDelta)),
      narrativeHistory: [...prev.narrativeHistory, segment]
    }));
    
    // Update chat history for context
    setChatHistory(prev => [
      ...prev,
      { role: 'user', parts: [{ text: "游戏开始。" }] },
      { role: 'model', parts: [{ text: JSON.stringify({ narrative: segment.text, options: segment.options }) }] }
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
      narrativeHistory: [...prev.narrativeHistory, segment]
    }));

    setChatHistory(prev => [
      ...prev,
      { role: 'user', parts: [{ text: choice }] },
      { role: 'model', parts: [{ text: JSON.stringify({ narrative: segment.text, options: segment.options }) }] }
    ]);

    setIsGenerating(false);

    // Auto-generate image in background
    generateGameImage(segment.text).then(url => {
      if (url) appendImageToLatestSegment(url);
    });
  };

  if (phase === GamePhase.INTRO) {
    return (
      <div className="min-h-screen bg-[url('https://picsum.photos/1920/1080?grayscale&blur=2')] bg-cover bg-center flex items-center justify-center">
        <div className="bg-black/80 backdrop-blur-md p-12 max-w-2xl text-center border-y-4 border-gold-leaf shadow-2xl">
          <h1 className="text-6xl font-serif text-gold-leaf mb-6 tracking-widest drop-shadow-lg">仙剑奇侠传</h1>
          <h2 className="text-3xl font-serif text-white mb-8">Sword & Fairy: Echoes</h2>
          <p className="text-stone-300 mb-10 text-lg leading-relaxed">
            重温李逍遥的传奇故事。在 AI 驱动的交互式传奇中，铸造你的命运，具象化你的旅程，揭开世界的秘密。
          </p>
          <button 
            onClick={startGame}
            className="group relative px-10 py-4 bg-transparent overflow-hidden rounded-sm border-2 border-gold-leaf text-gold-leaf font-bold tracking-widest hover:text-black transition-colors duration-300"
          >
            <span className="absolute inset-0 w-full h-full bg-gold-leaf transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-out"></span>
            <span className="relative z-10">入梦 (ENTER)</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-stone-900">
      {/* Main Game Area */}
      <div className="flex-1 flex flex-col h-full max-w-5xl mx-auto shadow-2xl relative">
        <div className="flex-1 flex overflow-hidden">
          {/* Narrative Column */}
          <div className="flex-[2] flex flex-col bg-paper relative">
             {/* Header */}
             <div className="h-16 bg-stone-100 border-b border-stone-300 flex items-center justify-between px-6 shrink-0">
               <span className="font-serif font-bold text-stone-700 text-lg">仙剑奇侠传：回响</span>
               <span className="text-xs text-stone-400 font-mono">{gameState.location}</span>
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
          <div className="flex-1 w-80 shrink-0">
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
  );
};

export default App;