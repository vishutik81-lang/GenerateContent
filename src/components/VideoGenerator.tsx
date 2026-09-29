import { useState, useRef, useEffect } from 'react';
import { generateImageUrl } from '../utils/api';

interface Props {
  nsfw: boolean;
}

export default function VideoGenerator({ nsfw }: Props) {
  const [prompt, setPrompt] = useState('');
  const [frames, setFrames] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [fps, setFps] = useState(2);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const handleGenerate = () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setIsPlaying(false);
    
    const numFrames = 6;
    const baseSeed = Math.floor(Math.random() * 10000);
    const newFrames: string[] = [];
    
    for (let i = 0; i < numFrames; i++) {
      const framePrompt = `${prompt}, cinematic shot, frame ${i + 1}`;
      newFrames.push(generateImageUrl(framePrompt, nsfw, 512, 512, baseSeed + i * 5));
    }
    
    setFrames(newFrames);
    setCurrentFrame(0);
    setTimeout(() => setLoading(false), 4000);
  };

  const togglePlay = () => {
    if (isPlaying) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      intervalRef.current = setInterval(() => {
        setCurrentFrame(prev => (prev + 1) % frames.length);
      }, 1000 / fps);
    }
  };

  useEffect(() => {
    if (isPlaying && intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = setInterval(() => {
        setCurrentFrame(prev => (prev + 1) % frames.length);
      }, 1000 / fps);
    }
  }, [fps, isPlaying, frames.length]);

  return (
    <div className="space-y-6">
      <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700/50">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">🎬</span>
          Генерация видео
          {nsfw && (
            <span className="ml-2 px-2 py-0.5 bg-red-500/20 text-red-400 text-xs rounded-full border border-red-500/30">
              Без цензуры
            </span>
          )}
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Описание видео/анимации</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={nsfw
                ? "Опишите любую анимацию без ограничений..."
                : "Опишите сцену для видео/анимации..."}
              className="w-full h-24 bg-gray-900/50 border border-gray-600/50 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/25 resize-none transition-all"
            />
          </div>

          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="block text-sm text-gray-400 mb-2">Скорость: {fps} FPS</label>
              <input
                type="range"
                min="1"
                max="8"
                value={fps}
                onChange={(e) => setFps(Number(e.target.value))}
                className="w-full accent-purple-500"
              />
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={!prompt.trim()}
            className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-medium hover:from-purple-500 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
          >
            <span>🎥</span> Сгенерировать кадры
          </button>
        </div>
      </div>

      {frames.length > 0 && (
        <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700/50">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-medium text-gray-400">
              Кадр {currentFrame + 1} / {frames.length}
            </h4>
            <button
              onClick={togglePlay}
              className={`px-4 py-2 rounded-lg transition-all text-sm flex items-center gap-2 ${
                isPlaying 
                  ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                  : 'bg-green-500/20 text-green-400 border border-green-500/30'
              }`}
            >
              {isPlaying ? '⏸ Пауза' : '▶️ Воспроизвести'}
            </button>
          </div>
          
          <div className="relative rounded-xl overflow-hidden bg-gray-900/50 aspect-square max-w-lg mx-auto">
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80 z-10">
                <div className="text-center">
                  <svg className="animate-spin h-8 w-8 text-purple-500 mx-auto mb-2" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  <p className="text-gray-400 text-sm">Генерация кадров...</p>
                </div>
              </div>
            )}
            <img
              src={frames[currentFrame]}
              alt={`Frame ${currentFrame + 1}`}
              className="w-full h-full object-cover"
              onLoad={() => setLoading(false)}
            />
          </div>

          <div className="flex gap-2 mt-4 justify-center">
            {frames.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentFrame(i)}
                className={`w-3 h-3 rounded-full transition-all ${
                  i === currentFrame ? 'bg-purple-500 scale-125' : 'bg-gray-600 hover:bg-gray-500'
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
