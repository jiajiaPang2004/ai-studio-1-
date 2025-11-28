import React from 'react';

interface ActionPanelProps {
  options: string[];
  onChoose: (option: string) => void;
  disabled: boolean;
}

const ActionPanel: React.FC<ActionPanelProps> = ({ options, onChoose, disabled }) => {
  return (
    <div className="p-6 bg-stone-100 border-t border-stone-300 shrink-0">
      <h3 className="text-sm font-bold text-stone-500 uppercase tracking-widest mb-4">行动 (Actions)</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {options.map((option, idx) => (
          <button
            key={idx}
            onClick={() => onChoose(option)}
            disabled={disabled}
            className={`
              px-6 py-4 text-left rounded-lg border-2 transition-all duration-300
              ${disabled 
                ? 'opacity-50 cursor-not-allowed border-stone-200 bg-stone-50' 
                : 'border-stone-300 bg-white hover:border-cinnabar hover:text-cinnabar hover:shadow-md active:scale-[0.99]'}
            `}
          >
            <span className="font-bold mr-2 text-stone-400">{idx + 1}.</span>
            {option}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ActionPanel;