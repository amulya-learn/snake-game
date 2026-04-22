/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Music, Gamepad2, Info, Github, ExternalLink } from 'lucide-react';
import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';
import { SONGS } from './constants';
import { Song } from './types';

export default function App() {
  const [currentSong, setCurrentSong] = useState<Song>(SONGS[0]);
  const [currentScore, setCurrentScore] = useState(0);
  const [showInfo, setShowInfo] = useState(false);

  // Background pattern component for glitch visual
  const Background = () => (
    <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden bg-black scanlines animate-tear">
      <div 
        className="absolute inset-0 opacity-20" 
        style={{ 
          backgroundImage: `radial-gradient(var(--color-magenta) 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }}
      />
      <div className="absolute top-0 left-0 w-full h-full bg-noise" />
    </div>
  );

  return (
    <div className="min-h-screen text-cyan font-mono selection:bg-magenta selection:text-black uppercase text-xl md:text-2xl pt-2">
      <Background />

      {/* Navigation Header */}
      <header className="px-8 py-4 flex justify-between items-center border-b-4 border-magenta bg-black relative animate-glitch chromatic-box mx-4 mb-8">
        <div className="flex items-center gap-4">
          <div className="w-4 h-4 bg-cyan shadow-[0_0_15px_var(--color-cyan)]" />
          <h1 className="text-2xl md:text-3xl font-pixel chromatic-text truncate">NEON_RHYTHM.EXE</h1>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <button 
            id="info-toggle"
            onClick={() => setShowInfo(!showInfo)}
            className="px-2 py-1 chromatic-border flex items-center justify-center hover:bg-cyan hover:text-black transition-colors font-bold"
          >
            SYS.INFO
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-[calc(100vh-180px)] px-4 gap-8">
        {/* Left Info Panel */}
        <aside className="w-full lg:w-72 border-4 border-cyan bg-black p-4 flex flex-col gap-6 chromatic-box h-fit">
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-magenta tracking-widest animate-pulse">&gt; ENV_VARS</h2>
            <div className="p-3 border-2 border-magenta bg-magenta/10 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <span className="text-lg font-bold chromatic-text">SYS.ACTIVE</span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-cyan">
                  <span>FPS:</span>
                  <span className="text-magenta font-bold">59.9</span>
                </div>
                <div className="flex justify-between text-cyan">
                  <span>PING:</span>
                  <span className="text-magenta font-bold">12MS</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-bold text-magenta tracking-widest">&gt; CTRLS</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-2 bg-black border-2 border-cyan flex flex-col items-center justify-center text-center">
                <kbd className="text-xl font-bold text-magenta block mb-1">WASD</kbd>
                <p className="text-sm text-cyan">MOVE</p>
              </div>
              <div className="p-2 bg-black border-2 border-cyan flex flex-col items-center justify-center text-center">
                <kbd className="text-xl font-bold text-magenta block mb-1">SPC</kbd>
                <p className="text-sm text-cyan">PAUSE</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Center: Main Game Area */}
        <section className="flex-1 relative flex flex-col items-center justify-center gap-8 bg-transparent z-10 min-w-0">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full flex justify-center animate-glitch"
          >
            <SnakeGame 
              accentColor={"#00FFFF"} 
              onScoreUpdate={setCurrentScore} 
            />
          </motion.div>
          
          <div className="w-full max-w-[500px] chromatic-box">
             <MusicPlayer songs={SONGS} onSongChange={setCurrentSong} />
          </div>
        </section>

        {/* Right Stats Panel */}
        <aside className="w-full lg:w-64 border-4 border-magenta bg-black flex flex-col items-center py-6 gap-8 chromatic-box h-fit right-4">
          <div className="w-full px-4 text-center">
            <span className="block text-xl text-cyan mb-2">&gt; SCORE</span>
            <div className="bg-black border-4 border-cyan py-4 px-2 text-center w-full shadow-[inset_0_0_15px_var(--color-cyan)]">
              <span className="text-5xl font-pixel chromatic-text">{currentScore.toString().padStart(4, '0')}</span>
            </div>
          </div>

          <div className="w-full px-4 flex flex-col gap-2">
            <span className="block text-xl text-cyan text-center">&gt; SIGNAL</span>
            <div className="flex items-end gap-1 h-32 justify-center border-b-4 border-cyan pb-1">
              {Array.from({ length: 9 }).map((_, i) => (
                <motion.div
                  key={i}
                  animate={{ height: `${Math.random() * 80 + 20}%` }}
                  transition={{ 
                    duration: Math.random() * 0.2 + 0.1, 
                    repeat: Infinity, 
                    repeatType: "reverse",
                    delay: i * 0.05
                  }}
                  className="w-4 bg-magenta shadow-[0_0_10px_var(--color-magenta)]"
                />
              ))}
            </div>
          </div>
        </aside>
      </main>

      {/* Info Modal */}
      <AnimatePresence>
        {showInfo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 scanlines"
            onClick={() => setShowInfo(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="bg-black border-4 border-magenta p-8 max-w-lg w-full chromatic-box flex flex-col gap-6 animate-tear"
              onClick={e => e.stopPropagation()}
            >
              <h2 className="text-3xl font-pixel chromatic-text border-b-4 border-cyan pb-4">ERR_NEON</h2>
              <p className="text-cyan text-xl leading-relaxed">
                CRITICAL MALFUNCTION. 
                SNAKE PROTOCOL OVERRIDDEN.
                AUDIO SYNC INITIATED.
              </p>
              <div className="p-4 bg-magenta/10 border-2 border-cyan space-y-4">
                <h4 className="text-lg text-magenta font-bold underline">&gt; DEBUG.LOG</h4>
                <ul className="text-lg space-y-2 text-cyan">
                  <li className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-magenta animate-pulse" /> FRAGMENT 1
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-magenta animate-pulse" /> FRAGMENT 2
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-magenta animate-pulse" /> CHROMATIC_ABERRATION
                  </li>
                </ul>
              </div>
              <button 
                id="close-info-btn"
                onClick={() => setShowInfo(false)}
                className="w-full bg-cyan text-black py-3 font-pixel hover:bg-magenta hover:text-white transition-colors"
              >
                ABORT
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="mt-8 border-t-4 border-cyan bg-black p-4 flex justify-between items-center text-magenta chromatic-box mx-4 mb-4 font-bold md:col-span-12 shrink-0">
        <div>&gt; TERMINAL_SEQ_99</div>
        <div className="flex animate-pulse">
          <ExternalLink className="w-6 h-6 mr-2" />
          CONNECTION_LOST...
        </div>
      </footer>
    </div>
  );
}
