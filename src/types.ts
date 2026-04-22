export interface Song {
  id: string;
  title: string;
  artist: string;
  url: string;
  cover: string;
  color: string;
}

export type Point = {
  x: number;
  y: number;
};

export type GameState = 'START' | 'PLAYING' | 'PAUSED' | 'GAMEOVER';
