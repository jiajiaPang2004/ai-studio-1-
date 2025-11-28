
import React, { useEffect, useRef, useState } from 'react';

interface MusicPlayerProps {
  mood: string;
}

// Curated tracks that approximate the Chinese Paladin OST style
const TRACKS: Record<string, string> = {
  'intro': 'https://cdn.pixabay.com/audio/2022/10/28/audio_6641680786.mp3', // Ethereal/Opening
  'dream': 'https://cdn.pixabay.com/audio/2022/11/02/audio_822ca95e7c.mp3', // Eerie/Tension
  'town': 'https://cdn.pixabay.com/audio/2022/10/05/audio_6862595208.mp3', // Bamboo Flute (Happy/Neutral)
  'sad': 'https://cdn.pixabay.com/audio/2024/09/10/audio_5542e74239.mp3', // Melancholic Piano/Zither
  'battle': 'https://cdn.pixabay.com/audio/2022/03/09/audio_822ca95e7c.mp3', // Action/Drum
  'mystery': 'https://cdn.pixabay.com/audio/2022/05/05/audio_13b5645532.mp3', // Mystery/Cave
  'default': 'https://cdn.pixabay.com/audio/2022/10/05/audio_6862595208.mp3'
};

const MusicPlayer: React.FC<MusicPlayerProps> = ({ mood }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentSrc, setCurrentSrc] = useState<string>(TRACKS['intro']);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    // Global listener to capture the first user interaction anywhere on the page
    const unlockAudio = () => {
      setHasInteracted(true);
      if (audioRef.current && audioRef.current.paused) {
        audioRef.current.play().catch(e => console.log("Audio play failed even after interaction", e));
      }
    };
    
    window.addEventListener('click', unlockAudio, { once: true });
    return () => window.removeEventListener('click', unlockAudio);
  }, []);

  useEffect(() => {
    const targetSrc = TRACKS[mood] || TRACKS['default'];
    if (targetSrc !== currentSrc) {
      setCurrentSrc(targetSrc);
    }
  }, [mood, currentSrc]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = 0.5;
      
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => setIsPlaying(true))
          .catch(error => {
            console.log("Auto-play blocked by browser. Waiting for user interaction.");
            setIsPlaying(false);
          });
      }
    }
  }, [currentSrc, hasInteracted]); // Try playing when source changes OR when user first interacts

  const togglePlay = () => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsPlaying(true));
    }
  };

  return (
    <div className="flex items-center gap-2 bg-[#2c1810]/80 border border-[#5d4037] rounded-full px-3 py-1 backdrop-blur-sm z-50">
      <audio 
        ref={audioRef} 
        src={currentSrc} 
        loop 
        playsInline
      />
      <button 
        onClick={togglePlay}
        className="text-[#cfa557] hover:text-[#e6cca0] transition-colors flex items-center gap-2"
        title="点击播放/暂停"
      >
        {isPlaying ? (
          <span className="flex items-center gap-1">
            <span className="animate-pulse text-[#cfa557]">♫</span>
            <span className="text-xs font-serif whitespace-nowrap">仙籁: 奏</span>
          </span>
        ) : (
          <span className="flex items-center gap-1">
            <span className="text-stone-500">✕</span>
            <span className="text-xs font-serif text-stone-400 whitespace-nowrap">仙籁: 停 (点击开启)</span>
          </span>
        )}
      </button>
    </div>
  );
};

export default MusicPlayer;
