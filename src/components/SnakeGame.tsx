import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RefreshCcw, Play } from 'lucide-react';
import { Point, GameState } from '../types';
import { GRID_SIZE, INITIAL_SNAKE, GAME_SPEED } from '../constants';

interface SnakeGameProps {
  accentColor: string;
  onScoreUpdate: (score: number) => void;
}

export const SnakeGame: React.FC<SnakeGameProps> = ({ accentColor, onScoreUpdate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Point>({ x: 0, y: -1 });
  const [gameState, setGameState] = useState<GameState>('START');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem('snake-high-score');
    return saved ? parseInt(saved, 10) : 0;
  });

  const gameLoopRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Ensure food doesn't spawn on snake
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection({ x: 0, y: -1 });
    setScore(0);
    onScoreUpdate(0);
    setFood(generateFood(INITIAL_SNAKE));
    setGameState('PLAYING');
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
          if (direction.y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
          if (direction.y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
          if (direction.x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
          if (direction.x !== -1) setDirection({ x: 1, y: 0 });
          break;
        case ' ':
          if (gameState === 'PLAYING') setGameState('PAUSED');
          else if (gameState === 'PAUSED') setGameState('PLAYING');
          else if (gameState === 'START' || gameState === 'GAMEOVER') resetGame();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, gameState]);

  const update = (timestamp: number) => {
    if (gameState !== 'PLAYING') return;

    if (timestamp - lastUpdateRef.current > GAME_SPEED) {
      lastUpdateRef.current = timestamp;

      setSnake(prevSnake => {
        const newHead = {
          x: prevSnake[0].x + direction.x,
          y: prevSnake[0].y + direction.y,
        };

        // Collision with walls
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameState('GAMEOVER');
          return prevSnake;
        }

        // Collision with self
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameState('GAMEOVER');
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Eat food
        if (newHead.x === food.x && newHead.y === food.y) {
          const newScore = score + 10;
          setScore(newScore);
          onScoreUpdate(newScore);
          if (newScore > highScore) {
            setHighScore(newScore);
            localStorage.setItem('snake-high-score', newScore.toString());
          }
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }

    gameLoopRef.current = requestAnimationFrame(update);
  };

  useEffect(() => {
    if (gameState === 'PLAYING') {
      gameLoopRef.current = requestAnimationFrame(update);
    } else {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    }
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [gameState, direction, food, score]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width / GRID_SIZE;

    // Clear background
    ctx.fillStyle = '#000000'; // Pure black for Glitch mode
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid lines
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.15)'; // Cyan grid
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * size, 0);
      ctx.lineTo(i * size, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * size);
      ctx.lineTo(canvas.width, i * size);
      ctx.stroke();
    }

    // Draw food
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#FF00FF'; // Magenta food glow
    ctx.fillStyle = '#FF00FF';
    ctx.fillRect(food.x * size + 2, food.y * size + 2, size - 4, size - 4);

    // Draw snake
    ctx.shadowBlur = 15;
    ctx.shadowColor = accentColor;
    ctx.fillStyle = accentColor;
    snake.forEach((segment, index) => {
      const isHead = index === 0;
      ctx.fillRect(segment.x * size + 1, segment.y * size + 1, size - 2, size - 2);
      
      // Eyes for head (brutalist squares)
      if (isHead) {
        ctx.fillStyle = '#000000';
        ctx.shadowBlur = 0;
        const eyeSize = 3;
        if (direction.x === 1) {
          ctx.fillRect(segment.x * size + size - 6, segment.y * size + 4, eyeSize, eyeSize);
          ctx.fillRect(segment.x * size + size - 6, segment.y * size + size - 6, eyeSize, eyeSize);
        } else if (direction.x === -1) {
          ctx.fillRect(segment.x * size + 3, segment.y * size + 4, eyeSize, eyeSize);
          ctx.fillRect(segment.x * size + 3, segment.y * size + size - 6, eyeSize, eyeSize);
        } else if (direction.y === 1) {
          ctx.fillRect(segment.x * size + 4, segment.y * size + size - 6, eyeSize, eyeSize);
          ctx.fillRect(segment.x * size + size - 6, segment.y * size + size - 6, eyeSize, eyeSize);
        } else {
          ctx.fillRect(segment.x * size + 4, segment.y * size + 3, eyeSize, eyeSize);
          ctx.fillRect(segment.x * size + size - 6, segment.y * size + 3, eyeSize, eyeSize);
        }
        ctx.fillStyle = accentColor;
      }
    });

  }, [snake, food, accentColor, direction]);

  return (
    <div className="relative group p-4 bg-black border-4 border-cyan chromatic-box max-w-min mx-auto">
      {/* HUD Overlay placed relative to the game window */}
      <div className="absolute top-2 right-2 flex flex-col items-end gap-2 z-20 pointer-events-none">
        <div className="bg-black border-2 border-magenta p-2 text-right min-w-[120px]">
          <span className="block text-sm text-cyan uppercase mb-0.5">&gt; HI_SCORE</span>
          <span className="text-xl font-pixel text-magenta animate-pulse">{highScore.toString().padStart(4, '0')}</span>
        </div>
      </div>

      <canvas
        id="snake-canvas"
        ref={canvasRef}
        width={400}
        height={400}
        className="border-2 border-magenta bg-black relative z-10 scanlines"
      />

      <AnimatePresence>
        {gameState !== 'PLAYING' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 m-4 flex items-center justify-center bg-black/90 border-4 border-cyan z-30 animate-tear"
          >
            <div className="text-center p-8 flex flex-col items-center">
              {gameState === 'START' && (
                <motion.div
                  initial={{ y: 0 }}
                  animate={{ y: 0 }}
                  className="flex flex-col items-center gap-6"
                >
                  <h2 className="text-2xl font-pixel text-cyan tracking-widest uppercase chromatic-text text-center">
                    INIT_SEQ
                  </h2>
                  <button
                    id="start-btn"
                    onClick={resetGame}
                    className="group relative flex items-center gap-2 bg-black border-4 border-magenta text-magenta px-8 py-3 font-pixel hover:bg-magenta hover:text-black transition-colors uppercase animate-pulse"
                  >
                    <Play className="w-6 h-6 fill-current" />
                    EXECUTE
                  </button>
                  <p className="text-cyan text-sm uppercase tracking-widest">
                    AWAITING INPUT...
                  </p>
                </motion.div>
              )}

              {gameState === 'PAUSED' && (
                <div className="flex flex-col items-center gap-6">
                  <h2 className="text-3xl font-pixel text-magenta tracking-widest uppercase chromatic-text">
                    PAUSED
                  </h2>
                  <button
                    id="resume-btn"
                    onClick={() => setGameState('PLAYING')}
                    className="bg-black border-4 border-cyan text-cyan px-8 py-3 font-pixel hover:bg-cyan hover:text-black transition-colors uppercase"
                  >
                    RESUME
                  </button>
                </div>
              )}

              {gameState === 'GAMEOVER' && (
                <motion.div
                  initial={{ scale: 1, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center gap-4"
                >
                  <div className="mb-2 w-16 h-16 border-4 border-cyan bg-cyan/10 flex items-center justify-center animate-glitch">
                    <Trophy className="w-8 h-8 text-cyan" />
                  </div>
                  <h2 className="text-4xl font-pixel text-magenta tracking-widest uppercase chromatic-text">
                    SYS_FAIL
                  </h2>
                  <p className="text-cyan text-lg tracking-widest uppercase">&gt; SCORE // {score}</p>
                  <button
                    id="retry-btn"
                    onClick={resetGame}
                    className="mt-4 flex items-center gap-2 bg-black border-4 border-magenta text-magenta px-8 py-3 font-pixel hover:bg-magenta hover:text-black transition-colors uppercase"
                  >
                    <RefreshCcw className="w-6 h-6" />
                    REBOOT
                  </button>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
