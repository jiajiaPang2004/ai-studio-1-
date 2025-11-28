
import React, { useEffect, useRef } from 'react';
import { StorySegment } from '../types';

interface NarrativePanelProps {
  history: StorySegment[];
  isGenerating: boolean;
}

const NarrativePanel: React.FC<NarrativePanelProps> = ({ history, isGenerating }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, isGenerating]);

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-[#f4f1ea] border-r border-[#8b5a2b] shadow-inner bg-[url('https://www.transparenttextures.com/patterns/rice-paper-2.png')]">
      {history.map((segment, index) => (
        <div key={index} className={`relative p-4 rounded-sm ${index === history.length - 1 ? 'animate-fade-in' : 'opacity-90'}`}>
          {/* Decorative frame corners */}
          <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#8b5a2b]" />
          <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#8b5a2b]" />
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#8b5a2b]" />
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#8b5a2b]" />

          <p className="text-lg leading-loose text-[#2c1810] whitespace-pre-wrap font-serif font-medium">{segment.text}</p>
          
          {segment.imageUrl && (
            <div className="mt-6 flex justify-center">
              <div className="relative p-1 bg-stone-800 shadow-2xl transform rotate-1 hover:rotate-0 transition-transform duration-500">
                <img 
                  src={segment.imageUrl} 
                  alt="场景" 
                  className="max-w-md w-full h-auto object-cover border border-stone-600" 
                  style={{ 
                    imageRendering: 'pixelated',
                    filter: 'contrast(1.2) sepia(0.2) brightness(0.9)'
                  }}
                />
              </div>
            </div>
          )}
        </div>
      ))}
      
      {isGenerating && (
        <div className="flex items-center justify-center space-x-3 py-4 text-[#c44238]">
          <span className="animate-spin text-xl">☯</span>
          <span className="font-serif italic">命运流转中...</span>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
};

export default NarrativePanel;
