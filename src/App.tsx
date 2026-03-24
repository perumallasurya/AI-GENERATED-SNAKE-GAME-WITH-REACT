/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { MusicPlayer } from './components/MusicPlayer';
import { SnakeGame } from './components/SnakeGame';

export default function App() {
  return (
    <div className="min-h-screen bg-black text-cyan-400 font-sans selection:bg-fuchsia-500/30 overflow-x-hidden relative crt-flicker">
      {/* Glitch/Static Overlays */}
      <div className="noise-overlay" />
      <div className="scanlines" />
      
      <div className="w-full max-w-7xl mx-auto px-4 py-8 lg:py-12 min-h-screen flex flex-col relative z-10">
        <header className="text-center mb-10 border-b-4 border-fuchsia-500 pb-6">
          <h1 
            className="text-5xl md:text-7xl font-mono font-black uppercase tracking-tighter mb-4 glitch-text"
            data-text="SYSTEM_OVERRIDE"
          >
            SYSTEM_OVERRIDE
          </h1>
          <p className="text-fuchsia-500 font-mono text-lg tracking-widest uppercase animate-pulse">
            [ INITIALIZING PROTOCOL ]
          </p>
        </header>

        <main className="flex-1 flex flex-col lg:flex-row gap-8 lg:gap-12 items-center lg:items-start justify-center">
          <div className="w-full lg:w-auto flex-1 flex justify-center order-2 lg:order-1">
            <SnakeGame />
          </div>
          
          <div className="w-full lg:w-80 shrink-0 order-1 lg:order-2">
            <div className="sticky top-8">
              <MusicPlayer />
            </div>
          </div>
        </main>

        <footer className="mt-12 text-center text-cyan-700 font-mono text-sm border-t-4 border-cyan-900 pt-6">
          <p>TERMINAL_ID: {Math.random().toString(36).substring(2, 10).toUpperCase()} // CONNECTION_SECURE</p>
        </footer>
      </div>
    </div>
  );
}
