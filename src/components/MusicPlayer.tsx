import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, SkipForward, SkipBack, Music, Volume2 } from 'lucide-react';
import { Song } from '../types';

interface MusicPlayerProps {
  songs: Song[];
  onSongChange: (song: Song) => void;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({ songs, onSongChange }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const currentSong = songs[currentIndex];

  useEffect(() => {
    onSongChange(currentSong);
  }, [currentIndex]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % songs.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + songs.length) % songs.length);
    setIsPlaying(true);
  };

  const onTimeUpdate = () => {
    if (audioRef.current) {
      const val = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(val || 0);
    }
  };

  useEffect(() => {
    if (audioRef.current && isPlaying) {
      audioRef.current.play().catch(() => setIsPlaying(false));
    }
  }, [currentIndex]);

  return (
    <div className="w-full max-w-md mx-auto p-4 bg-black border-4 border-magenta chromatic-box relative overflow-hidden group">
      <div className="relative flex items-center gap-6 z-10">
        {/* Album Art */}
        <div className="relative shrink-0 border-2 border-cyan animate-pulse">
          <motion.div
            key={currentSong.id}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-24 h-24 overflow-hidden relative z-10"
          >
            <img 
              src={currentSong.cover} 
              alt={currentSong.title}
              className="w-full h-full object-cover grayscale contrast-150 mix-blend-screen"
            />
            <AnimatePresence>
              {isPlaying && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-magenta/30 mix-blend-overlay scanlines"
                />
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Info & Controls */}
        <div className="flex-1 min-w-0">
          <div className="mb-4">
            <h3 className="text-xl font-pixel chromatic-text truncate text-cyan">{currentSong.title}</h3>
            <p className="text-sm text-magenta truncate tracking-widest mt-2 font-bold animate-glitch">
              {currentSong.artist}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button 
              id="prev-btn"
              onClick={handlePrev}
              className="w-10 h-10 border-2 border-cyan flex items-center justify-center hover:bg-cyan hover:text-black text-cyan transition-colors"
            >
              <SkipBack className="w-5 h-5 fill-current" />
            </button>
            <button 
              id="play-pause-btn"
              onClick={togglePlay}
              className="w-14 h-14 border-4 border-magenta flex items-center justify-center bg-magenta/10 hover:bg-magenta hover:text-black shadow-[0_0_15px_var(--color-magenta)] text-magenta transition-colors animate-pulse"
            >
              {isPlaying ? (
                <Pause className="w-6 h-6 fill-current" />
              ) : (
                <Play className="w-6 h-6 fill-current ml-1" />
              )}
            </button>
            <button 
              id="next-btn"
              onClick={handleNext}
              className="w-10 h-10 border-2 border-cyan flex items-center justify-center hover:bg-cyan hover:text-black text-cyan transition-colors"
            >
              <SkipForward className="w-5 h-5 fill-current" />
            </button>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-6 border-t-2 border-cyan pt-4">
        <div className="flex justify-between text-xs uppercase text-magenta mb-2 font-bold">
          <span>&gt; PLAYBACK</span>
          <span className="opacity-80 animate-glitch">SYNC = {Math.floor(progress)}%</span>
        </div>
        <div className="w-full h-2 bg-black border border-cyan relative overflow-hidden">
          <motion.div 
            className="absolute top-0 left-0 h-full shadow-[0_0_8px_var(--color-magenta)]"
            animate={{ width: `${progress}%` }}
            transition={{ type: 'tween', ease: "linear", duration: 0.1 }}
            style={{ backgroundColor: 'var(--color-magenta)' }}
          />
        </div>
      </div>

      <audio
        ref={audioRef}
        src={currentSong.url}
        onTimeUpdate={onTimeUpdate}
        onEnded={handleNext}
      />
    </div>
  );
};
