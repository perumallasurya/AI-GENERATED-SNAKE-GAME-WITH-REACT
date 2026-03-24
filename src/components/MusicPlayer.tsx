import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX } from 'lucide-react';

const TRACKS = [
  { id: 1, title: 'Neon Drive', artist: 'AI Synth', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'Cyber City', artist: 'AI Synth', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'Digital Horizon', artist: 'AI Synth', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

export function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(console.error);
    } else if (!isPlaying && audioRef.current) {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const playNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  };

  const playPrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
  };

  const handleEnded = () => {
    playNext();
  };

  return (
    <div className="bg-black border-4 border-fuchsia-500 p-6 shadow-[8px_8px_0_#00ffff] w-full max-w-md mx-auto font-mono">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onEnded={handleEnded}
      />
      
      <div className="flex flex-col items-center mb-6">
        <div className="w-full h-24 border-4 border-cyan-400 bg-black flex items-center justify-center mb-4 relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjMDAwIiAvPgo8cmVjdCB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMGZmIiAvPgo8L3N2Zz4=')] opacity-50"></div>
          {isPlaying && (
            <div className="flex gap-1 items-end h-12 z-10">
              {[...Array(12)].map((_, i) => (
                <div 
                  key={i} 
                  className="w-2 bg-fuchsia-500"
                  style={{ 
                    height: `${Math.random() * 100}%`,
                    animation: `flicker ${0.1 + Math.random() * 0.3}s infinite alternate`
                  }}
                />
              ))}
            </div>
          )}
          {!isPlaying && <span className="text-cyan-400 z-10 animate-pulse">AUDIO_OFFLINE</span>}
        </div>
        <h3 
          className="text-2xl md:text-3xl font-black text-white glitch-text mb-2 uppercase text-center"
          data-text={currentTrack.title}
        >
          {currentTrack.title}
        </h3>
        <p className="text-fuchsia-500 text-sm uppercase">[{currentTrack.artist}]</p>
      </div>

      <div className="flex items-center justify-center gap-6 mb-6">
        <button onClick={playPrev} className="text-cyan-400 hover:text-fuchsia-500 hover:scale-110 transition-transform w-12 h-12 flex items-center justify-center">
          <SkipBack size={24} />
        </button>
        <button 
          onClick={togglePlay} 
          className="w-14 h-14 border-4 border-cyan-400 bg-black flex items-center justify-center text-cyan-400 hover:bg-cyan-400 hover:text-black transition-none shadow-[4px_4px_0_#ff00ff] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px]"
        >
          {isPlaying ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
        </button>
        <button onClick={playNext} className="text-cyan-400 hover:text-fuchsia-500 hover:scale-110 transition-transform w-12 h-12 flex items-center justify-center">
          <SkipForward size={24} />
        </button>
      </div>

      <div className="flex items-center gap-3 border-t-2 border-dashed border-fuchsia-500/50 pt-4">
        <button onClick={() => setIsMuted(!isMuted)} className="text-fuchsia-500 hover:text-cyan-400 w-12 h-12 flex items-center justify-center shrink-0">
          {isMuted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={isMuted ? 0 : volume}
          onChange={(e) => {
            setVolume(parseFloat(e.target.value));
            if (isMuted) setIsMuted(false);
          }}
          className="w-full h-2 bg-black border-2 border-cyan-400 appearance-none cursor-pointer accent-fuchsia-500"
        />
      </div>
    </div>
  );
}
