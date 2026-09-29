import { useState } from 'react';
import { speakText, voiceOptions } from '../utils/api';

interface Props {
  nsfw: boolean;
}

export default function AudioGenerator({ nsfw }: Props) {
  const [text, setText] = useState('');
  const [language, setLanguage] = useState('en-US');
  const [rate, setRate] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [generatedText, setGeneratedText] = useState('');

  const handleGenerate = () => {
    if (!text.trim()) return;
    setGeneratedText(text);
  };

  const handleSpeak = () => {
    if (!generatedText) return;
    
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(generatedText);
      utterance.lang = language;
      utterance.rate = rate;
      utterance.pitch = pitch;
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleStop = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700/50">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">🔊</span>
          Генерация аудио (Text-to-Speech)
          {nsfw && (
            <span className="ml-2 px-2 py-0.5 bg-red-500/20 text-red-400 text-xs rounded-full border border-red-500/30">
              Без цензуры
            </span>
          )}
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Текст для озвучивания</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={nsfw
                ? "Введите любой текст для озвучивания..."
                : "Введите текст, который нужно озвучить..."}
              className="w-full h-32 bg-gray-900/50 border border-gray-600/50 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/25 resize-none transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Язык</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full bg-gray-900/50 border border-gray-600/50 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-purple-500/50"
              >
                {voiceOptions.map(v => (
                  <option key={v.value} value={v.value}>{v.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Скорость: {rate.toFixed(1)}x</label>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                className="w-full accent-purple-500"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Тон: {pitch.toFixed(1)}</label>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={pitch}
                onChange={(e) => setPitch(Number(e.target.value))}
                className="w-full accent-purple-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleGenerate}
              disabled={!text.trim()}
              className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-medium hover:from-purple-500 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
            >
              <span>📝</span> Подготовить текст
            </button>

            {generatedText && (
              <button
                onClick={isSpeaking ? handleStop : handleSpeak}
                className={`px-6 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2 ${
                  isSpeaking
                    ? 'bg-red-600/80 text-white hover:bg-red-500/80'
                    : 'bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-500 hover:to-emerald-500'
                }`}
              >
                {isSpeaking ? '⏹ Стоп' : '▶️ Воспроизвести'}
              </button>
            )}
          </div>
        </div>
      </div>

      {generatedText && (
        <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700/50">
          <h4 className="text-sm font-medium text-gray-400 mb-3">Текст для озвучивания</h4>
          <div className="bg-gray-900/50 rounded-xl p-4">
            <p className="text-gray-200 whitespace-pre-wrap">{generatedText}</p>
          </div>
          
          {isSpeaking && (
            <div className="mt-4 flex items-center gap-3">
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="w-1 bg-purple-500 rounded-full animate-pulse"
                    style={{
                      height: `${Math.random() * 20 + 10}px`,
                      animationDelay: `${i * 0.1}s`,
                    }}
                  />
                ))}
              </div>
              <span className="text-sm text-purple-400">Воспроизведение...</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
