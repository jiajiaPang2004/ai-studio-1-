import React, { useState } from 'react';
import { generateGameImage, searchGameLore } from '../services/gemini';
import { SearchResult } from '../types';

interface ToolsPanelProps {
  health: number;
  mana: number;
  inventory: string[];
  currentContext: string; // Latest story text for prompting
}

enum ToolTab {
  STATUS = '状态',
  IMAGE = '绘梦',
  LORE = '天书'
}

const ToolsPanel: React.FC<ToolsPanelProps> = ({ health, mana, inventory, currentContext }) => {
  const [activeTab, setActiveTab] = useState<ToolTab>(ToolTab.STATUS);
  
  // Image State
  const [isImgLoading, setIsImgLoading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchLoading, setIsSearchLoading] = useState(false);
  const [searchResult, setSearchResult] = useState<{ answer: string, sources: SearchResult[] } | null>(null);

  const handleGenerateImage = async () => {
    if (!currentContext) return;
    setIsImgLoading(true);
    try {
      const result = await generateGameImage(currentContext);
      setGeneratedImage(result);
    } catch (e) {
      alert("幻境生成失败。");
    } finally {
      setIsImgLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearchLoading(true);
    try {
      const result = await searchGameLore(searchQuery);
      setSearchResult(result);
    } catch (e) {
      alert("天书无法开启。");
    } finally {
      setIsSearchLoading(false);
    }
  };

  return (
    <div className="w-full h-full bg-stone-50 flex flex-col border-l border-stone-300">
      {/* Tabs */}
      <div className="flex border-b border-stone-300 overflow-x-auto">
        {Object.values(ToolTab).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider px-2
              ${activeTab === tab ? 'bg-white text-cinnabar border-b-2 border-cinnabar' : 'text-stone-500 hover:bg-stone-100'}
            `}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === ToolTab.STATUS && (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-lg shadow-sm border border-stone-200">
              <h4 className="text-stone-500 text-xs font-bold uppercase mb-2">精 (Health)</h4>
              <div className="flex items-center space-x-2">
                <span className="text-cinnabar font-serif font-bold text-xl">{health}</span>
                <div className="flex-1 h-2 bg-stone-200 rounded-full overflow-hidden">
                  <div className="h-full bg-cinnabar transition-all duration-500" style={{ width: `${health}%` }} />
                </div>
              </div>
            </div>
            
            <div className="bg-white p-4 rounded-lg shadow-sm border border-stone-200">
              <h4 className="text-stone-500 text-xs font-bold uppercase mb-2">神 (Mana)</h4>
              <div className="flex items-center space-x-2">
                <span className="text-blue-600 font-serif font-bold text-xl">{mana}</span>
                <div className="flex-1 h-2 bg-stone-200 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${Math.min(100, (mana/50)*100)}%` }} />
                </div>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-sm border border-stone-200">
              <h4 className="text-stone-500 text-xs font-bold uppercase mb-2">行囊 (Inventory)</h4>
              <div className="grid grid-cols-2 gap-2">
                {inventory.map((item, i) => (
                  <div key={i} className="bg-stone-50 p-2 rounded text-sm border border-stone-200 text-stone-700">
                    {item}
                  </div>
                ))}
                {inventory.length === 0 && <span className="text-stone-400 italic text-sm">空空如也</span>}
              </div>
            </div>
          </div>
        )}

        {activeTab === ToolTab.IMAGE && (
          <div className="space-y-4">
            <p className="text-xs text-stone-500">
              使用 Flash Image 将当前剧情转化为水墨画卷。
            </p>
            <button
              onClick={handleGenerateImage}
              disabled={isImgLoading || !currentContext}
              className="w-full py-3 bg-jade text-white rounded-lg font-bold hover:bg-emerald-700 transition-colors disabled:opacity-50"
            >
              {isImgLoading ? '绘卷生成中...' : '重新生成场景'}
            </button>
            
            {generatedImage && (
              <div className="mt-4 animate-fade-in">
                <img src={generatedImage} alt="Generated Scene" className="w-full rounded border border-stone-300 shadow-md" />
                <a href={generatedImage} download="scene.png" className="block text-center text-xs text-blue-600 mt-1 hover:underline">下载画卷</a>
              </div>
            )}
          </div>
        )}

        {activeTab === ToolTab.LORE && (
          <div className="space-y-4">
            <p className="text-xs text-stone-500">
              查阅天书 (Google Search) 获取攻略、剧情背景或人物信息。
            </p>
            <div className="flex space-x-2">
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="例如：李逍遥的绝招是什么？"
                className="flex-1 p-2 border border-stone-300 rounded bg-white text-sm"
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
              <button 
                onClick={handleSearch}
                disabled={isSearchLoading}
                className="px-4 bg-stone-800 text-white rounded hover:bg-black disabled:opacity-50"
              >
                ?
              </button>
            </div>

            {isSearchLoading && <p className="text-xs text-stone-400 italic">正在沟通天地神灵...</p>}
            
            {searchResult && (
              <div className="bg-white p-3 rounded border border-stone-200 shadow-sm text-sm space-y-3">
                <p className="text-stone-800 leading-relaxed">{searchResult.answer}</p>
                {searchResult.sources.length > 0 && (
                  <div className="pt-2 border-t border-stone-100">
                    <p className="text-xs font-bold text-stone-500 mb-1">来源 (Sources):</p>
                    <ul className="space-y-1">
                      {searchResult.sources.map((s, i) => (
                        <li key={i}>
                          <a href={s.uri} target="_blank" rel="noopener noreferrer" className="text-blue-600 text-xs hover:underline truncate block">
                            {s.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ToolsPanel;