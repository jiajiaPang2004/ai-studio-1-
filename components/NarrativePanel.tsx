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
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-paper/80 backdrop-blur-sm border-r border-stone-300">
      {history.map((segment, index) => (
        <div key={index} className={`prose prose-stone max-w-none ${index === history.length - 1 ? 'animate-fade-in' : 'opacity-80'}`}>
          <p className="text-lg leading-relaxed text-ink whitespace-pre-wrap">{segment.text}</p>
          {segment.imageUrl && (
            <div className="mt-4 rounded-lg overflow-hidden border-4 border-double border-stone-400 shadow-lg">
              <img src={segment.imageUrl} alt="Scene visualization" className="w-full h-auto object-cover" />
            </div>
          )}
        </div>
      ))}
      
      {isGenerating && (
        <div className="flex items-center space-x-2 text-cinnabar italic">
          <div className="w-2 h-2 bg-cinnabar rounded-full animate-bounce" />
          <div className="w-2 h-2 bg-cinnabar rounded-full animate-bounce delay-75" />
          <div className="w-2 h-2 bg-cinnabar rounded-full animate-bounce delay-150" />
          <span>命运流转中...</span>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
};

export default NarrativePanel;
