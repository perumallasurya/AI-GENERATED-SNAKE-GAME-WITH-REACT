import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Trophy, Gamepad2, PauseCircle } from 'lucide-react';

type Point = { x: number; y: number };
type Particle = { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string };

const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Point = { x: 0, y: -1 }; // Up
const GAME_SPEED = 70;

export function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const snakeRef = useRef<Point[]>([...INITIAL_SNAKE]);
  const directionRef = useRef<Point>({ ...INITIAL_DIRECTION });
  const foodRef = useRef<Point>({ x: 5, y: 5 });
  const particlesRef = useRef<Particle[]>([]);
  const shakeRef = useRef<number>(0);
  
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const lastMoveTimeRef = useRef(0);
  const requestRef = useRef<number>();

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const isOnSnake = currentSnake.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      );
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const createParticles = (x: number, y: number, count: number, color: string) => {
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        x: x + 0.5,
        y: y + 0.5,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        life: 20 + Math.random() * 20,
        maxLife: 40,
        color
      });
    }
  };

  const resetGame = () => {
    snakeRef.current = [...INITIAL_SNAKE];
    directionRef.current = { ...INITIAL_DIRECTION };
    foodRef.current = generateFood(INITIAL_SNAKE);
    particlesRef.current = [];
    shakeRef.current = 0;
    setScore(0);
    setGameOver(false);
    setHasStarted(true);
    setIsPaused(false);
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }

    if (e.key === ' ') {
      if (gameOver) {
        resetGame();
      } else if (hasStarted) {
        setIsPaused((p) => !p);
      } else {
        setHasStarted(true);
      }
      return;
    }

    if (gameOver || isPaused || !hasStarted) return;

    const currentDir = directionRef.current;
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
        if (currentDir.y !== 1) directionRef.current = { x: 0, y: -1 };
        break;
      case 'ArrowDown':
      case 's':
        if (currentDir.y !== -1) directionRef.current = { x: 0, y: 1 };
        break;
      case 'ArrowLeft':
      case 'a':
        if (currentDir.x !== 1) directionRef.current = { x: -1, y: 0 };
        break;
      case 'ArrowRight':
      case 'd':
        if (currentDir.x !== -1) directionRef.current = { x: 1, y: 0 };
        break;
    }
  }, [gameOver, isPaused, hasStarted, generateFood]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const CELL_SIZE = canvas.width / GRID_SIZE;

    ctx.save();
    if (shakeRef.current > 0) {
      const dx = (Math.random() - 0.5) * shakeRef.current;
      const dy = (Math.random() - 0.5) * shakeRef.current;
      ctx.translate(dx, dy);
    }

    // Clear background
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(canvas.width, i * CELL_SIZE);
      ctx.stroke();
    }

    // Draw food
    ctx.fillStyle = '#ff00ff';
    ctx.shadowColor = '#ff00ff';
    ctx.shadowBlur = 15;
    const pulse = Math.sin(Date.now() / 150) * 2;
    ctx.fillRect(
      foodRef.current.x * CELL_SIZE + 2 - pulse / 2, 
      foodRef.current.y * CELL_SIZE + 2 - pulse / 2, 
      CELL_SIZE - 4 + pulse, 
      CELL_SIZE - 4 + pulse
    );
    ctx.shadowBlur = 0;

    // Draw snake
    snakeRef.current.forEach((segment, index) => {
      const isHead = index === 0;
      ctx.fillStyle = isHead ? '#00ffff' : `rgba(0, 255, 255, ${0.5 + (1 - index / snakeRef.current.length) * 0.5})`;
      
      if (isHead) {
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 10;
      } else {
        ctx.shadowBlur = 0;
      }

      ctx.fillRect(
        segment.x * CELL_SIZE + 1,
        segment.y * CELL_SIZE + 1,
        CELL_SIZE - 2,
        CELL_SIZE - 2
      );
    });
    ctx.shadowBlur = 0;

    // Draw particles
    particlesRef.current.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.life / p.maxLife;
      ctx.fillRect(p.x * CELL_SIZE, p.y * CELL_SIZE, CELL_SIZE / 3, CELL_SIZE / 3);
    });
    ctx.globalAlpha = 1.0;

    ctx.restore();
  }, []);

  const gameLoop = useCallback((time: number) => {
    if (gameOver || isPaused || !hasStarted) {
      draw();
      requestRef.current = requestAnimationFrame(gameLoop);
      return;
    }

    if (time - lastMoveTimeRef.current >= GAME_SPEED) {
      lastMoveTimeRef.current = time;

      const prevSnake = snakeRef.current;
      const head = prevSnake[0];
      const newHead = {
        x: head.x + directionRef.current.x,
        y: head.y + directionRef.current.y,
      };

      // Check wall collision
      if (
        newHead.x < 0 ||
        newHead.x >= GRID_SIZE ||
        newHead.y < 0 ||
        newHead.y >= GRID_SIZE
      ) {
        setGameOver(true);
        shakeRef.current = 20;
        createParticles(head.x, head.y, 40, '#ff00ff');
        draw();
        requestRef.current = requestAnimationFrame(gameLoop);
        return;
      }

      // Check self collision
      if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true);
        shakeRef.current = 20;
        createParticles(head.x, head.y, 40, '#ff00ff');
        draw();
        requestRef.current = requestAnimationFrame(gameLoop);
        return;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food collision
      if (newHead.x === foodRef.current.x && newHead.y === foodRef.current.y) {
        setScore((s) => s + 10);
        foodRef.current = generateFood(newSnake);
        shakeRef.current = 5;
        createParticles(newHead.x, newHead.y, 20, '#00ffff');
      } else {
        newSnake.pop();
      }

      snakeRef.current = newSnake;
    }

    // Update particles
    particlesRef.current.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 1;
    });
    particlesRef.current = particlesRef.current.filter(p => p.life > 0);

    // Update shake
    if (shakeRef.current > 0) {
      shakeRef.current *= 0.8;
      if (shakeRef.current < 0.5) shakeRef.current = 0;
    }

    draw();
    requestRef.current = requestAnimationFrame(gameLoop);
  }, [gameOver, isPaused, hasStarted, generateFood, draw]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameLoop]);

  return (
    <div className="flex flex-col items-center w-full font-mono">
      <div className="mb-6 flex justify-between items-center w-full max-w-md px-4 py-3 bg-black border-4 border-cyan-400 shadow-[8px_8px_0_#ff00ff]">
        <div className="flex items-center gap-3">
          <Trophy className="w-8 h-8 text-cyan-400" />
          <span className="text-fuchsia-500 text-2xl font-bold">{score}</span>
        </div>
        <div className="flex items-center">
          {isPaused ? (
            <PauseCircle className="w-8 h-8 text-fuchsia-500" />
          ) : (
            <Gamepad2 className="w-8 h-8 text-cyan-400" />
          )}
        </div>
      </div>

      <div className="relative bg-black border-4 border-cyan-400 shadow-[8px_8px_0_#ff00ff] overflow-hidden p-2">
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="bg-cyan-900/30 block"
          style={{ 
            width: 'min(80vw, 400px)',
            height: 'min(80vw, 400px)',
            objectFit: 'contain'
          }}
        />

        {(!hasStarted || gameOver || isPaused) && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20">
            {gameOver ? (
              <>
                <h2 className="text-4xl font-black text-fuchsia-500 mb-2 glitch-text" data-text="FATAL_ERROR">FATAL_ERROR</h2>
                <p className="text-cyan-400 text-xl mb-6">SCORE: {score}</p>
                <button 
                  onClick={resetGame}
                  className="px-6 py-3 bg-black border-4 border-cyan-400 text-cyan-400 font-bold hover:bg-cyan-400 hover:text-black transition-none shadow-[4px_4px_0_#ff00ff] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] uppercase tracking-wider"
                >
                  REBOOT
                </button>
              </>
            ) : !hasStarted ? (
              <>
                <h2 className="text-4xl font-black text-cyan-400 mb-6 glitch-text" data-text="SNAKE.EXE">SNAKE.EXE</h2>
                <button 
                  onClick={() => setHasStarted(true)}
                  className="px-8 py-3 bg-fuchsia-500 border-4 border-fuchsia-500 text-black font-bold hover:bg-black hover:text-fuchsia-500 transition-none shadow-[4px_4px_0_#00ffff] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] uppercase tracking-wider"
                >
                  EXECUTE
                </button>
                <p className="text-cyan-600 mt-6 text-xs text-center">
                  INPUT: ARROWS / WASD<br/>INTERRUPT: SPACE
                </p>
              </>
            ) : isPaused ? (
              <>
                <h2 className="text-4xl font-black text-cyan-400 mb-6 glitch-text" data-text="SYSTEM_PAUSED">SYSTEM_PAUSED</h2>
                <button 
                  onClick={() => setIsPaused(false)}
                  className="px-8 py-3 bg-fuchsia-500 border-4 border-fuchsia-500 text-black font-bold hover:bg-black hover:text-fuchsia-500 transition-none shadow-[4px_4px_0_#00ffff] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] uppercase tracking-wider"
                >
                  RESUME
                </button>
              </>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
