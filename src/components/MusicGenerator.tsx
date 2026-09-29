import { useState, useRef } from 'react';
import { generateImageUrl } from '../utils/api';

interface Props {
  nsfw: boolean;
}

export default function MusicGenerator({ nsfw }: Props) {
  const [prompt, setPrompt] = useState('');
  const [genre, setGenre] = useState('electronic');
  const [duration, setDuration] = useState(10);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [visualizerData, setVisualizerData] = useState<number[]>(new Array(32).fill(0));
  const animFrameRef = useRef<number>(0);
  const oscillatorRef = useRef<OscillatorNode | null>(null);

  const genres = [
    { value: 'electronic', label: 'Электронная', icon: '🎹', notes: [261.63, 329.63, 392.00, 523.25] },
    { value: 'ambient', label: 'Эмбиент', icon: '🌊', notes: [220.00, 277.18, 329.63, 440.00] },
    { value: 'classical', label: 'Классика', icon: '🎻', notes: [261.63, 293.66, 329.63, 349.23, 392.00] },
    { value: 'jazz', label: 'Джаз', icon: '🎷', notes: [261.63, 311.13, 349.23, 415.30, 466.16] },
    { value: 'rock', label: 'Рок', icon: '🎸', notes: [196.00, 246.94, 293.66, 329.63, 392.00] },
    { value: 'hiphop', label: 'Хип-хоп', icon: '🎤', notes: [130.81, 164.81, 196.00, 220.00] },
    { value: 'lofi', label: 'Lo-Fi', icon: '☕', notes: [220.00, 261.63, 293.66, 349.23] },
    { value: 'cinematic', label: 'Кинематограф', icon: '🎬', notes: [196.00, 233.08, 261.63, 311.13, 392.00] },
  ];

  const generateAndPlay = () => {
    if (!prompt.trim() && !genre) return;
    
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    setAudioContext(ctx);
    setIsPlaying(true);

    const selectedGenre = genres.find(g => g.value === genre) || genres[0];
    const notes = selectedGenre.notes;
    
    // Create a melody based on genre
    const playNote = (freq: number, startTime: number, dur: number, type: OscillatorType = 'sine') => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);
      
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2000, startTime);
      
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.3, startTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + dur);
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(startTime);
      osc.stop(startTime + dur);
      oscillatorRef.current = osc;
    };

    const startTime = ctx.currentTime;
    const noteLength = 0.4;
    const totalNotes = Math.floor(duration / noteLength);

    for (let i = 0; i < totalNotes; i++) {
      const noteIndex = Math.floor(Math.random() * notes.length);
      const freq = notes[noteIndex] * (Math.random() > 0.7 ? 2 : 1);
      const time = startTime + i * noteLength;
      
      let oscType: OscillatorType = 'sine';
      switch (genre) {
        case 'rock': oscType = 'sawtooth'; break;
        case 'electronic': oscType = 'square'; break;
        case 'jazz': oscType = 'triangle'; break;
        case 'ambient': oscType = 'sine'; break;
        default: oscType = 'sine';
      }
      
      playNote(freq, time, noteLength * 0.9, oscType);
      
      // Add bass
      if (i % 4 === 0) {
        playNote(notes[0] / 2, time, noteLength * 2, 'sine');
      }
    }

    // Visualizer animation
    const animate = () => {
      setVisualizerData(prev => prev.map(() => Math.random() * 100));
      animFrameRef.current = requestAnimationFrame(animate);
    };
    animate();

    // Stop after duration
    setTimeout(() => {
      setIsPlaying(false);
      cancelAnimationFrame(animFrameRef.current);
      setVisualizerData(new Array(32).fill(0));
      ctx.close();
    }, duration * 1000);
  };

  const handleStop = () => {
    if (audioContext) {
      audioContext.close();
      setAudioContext(null);
    }
    if (oscillatorRef.current) {
      try { oscillatorRef.current.stop(); } catch(e) {}
    }
    setIsPlaying(false);
    cancelAnimationFrame(animFrameRef.current);
    setVisualizerData(new Array(32).fill(0));
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700/50">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">🎵</span>
          Генерация музыки
          {nsfw && (
            <span className="ml-2 px-2 py-0.5 bg-red-500/20 text-red-400 text-xs rounded-full border border-red-500/30">
              Без цензуры
            </span>
          )}
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Описание музыки / Настроение</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Опишите желаемую музыку: настроение, темп, инструменты..."
              className="w-full h-24 bg-gray-900/50 border border-gray-600/50 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/25 resize-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Жанр</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {genres.map(g => (
                <button
                  key={g.value}
                  onClick={() => setGenre(g.value)}
                  className={`px-3 py-2 rounded-lg text-sm transition-all flex items-center gap-1.5 ${
                    genre === g.value
                      ? 'bg-purple-600/30 border border-purple-500/50 text-purple-300'
                      : 'bg-gray-700/30 border border-gray-600/30 text-gray-400 hover:bg-gray-700/50'
                  }`}
                >
                  <span>{g.icon}</span>
                  <span className="truncate">{g.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Длительность: {duration} сек</label>
            <input
              type="range"
              min="5"
              max="30"
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full accent-purple-500"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            {!isPlaying ? (
              <button
                onClick={generateAndPlay}
                className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-medium hover:from-purple-500 hover:to-blue-500 transition-all flex items-center gap-2"
              >
                <span>🎶</span> Сгенерировать и играть
              </button>
            ) : (
              <button
                onClick={handleStop}
                className="px-6 py-2.5 bg-red-600/80 text-white rounded-xl font-medium hover:bg-red-500/80 transition-all flex items-center gap-2"
              >
                <span>⏹</span> Остановить
              </button>
            )}
          </div>
        </div>
      </div>

      {isPlaying && (
        <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700/50">
          <h4 className="text-sm font-medium text-gray-400 mb-4">Визуализация</h4>
          <div className="flex items-end justify-center gap-1 h-32 bg-gray-900/50 rounded-xl p-4">
            {visualizerData.map((height, i) => (
              <div
                key={i}
                className="w-2 bg-gradient-to-t from-purple-600 to-blue-400 rounded-t-sm transition-all duration-75"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
          <div className="mt-3 flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-sm text-gray-400">Воспроизведение: {genre}</span>
          </div>
        </div>
      )}

      {/* Hidden image for album art generation */}
      {prompt && (
        <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700/50">
          <h4 className="text-sm font-medium text-gray-400 mb-3">Обложка трека</h4>
          <div className="w-48 h-48 mx-auto rounded-xl overflow-hidden">
            <img
              src={generateImageUrl(`${prompt}, music album cover art, ${genre} style`, nsfw, 512, 512)}
              alt="Album cover"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      )}
    </div>
  );
}
