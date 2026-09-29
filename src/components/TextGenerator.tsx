import { useState } from 'react';
import { generateText, speakText, voiceOptions, textPresets } from '../utils/api';

interface Props {
  nsfw: boolean;
}

export default function TextGenerator({ nsfw }: Props) {
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState('en-US');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setResult('');
    try {
      const text = await generateText(prompt, nsfw);
      setResult(text);
    } catch (error) {
      setResult('Ошибка генерации. Попробуйте позже.');
    }
    setLoading(false);
  };

  const handleSpeak = () => {
    if (result) {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(result);
        utterance.lang = language;
        utterance.rate = 1.0;
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
      }
    }
  };

  const handleStopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const handleCopy = () => {
    if (result) {
      navigator.clipboard.writeText(result);
    }
  };

  const handlePreset = (presetPrompt: string) => {
    setPrompt(presetPrompt);
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700/50">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">✍️</span>
          Генерация текста
          {nsfw && (
            <span className="ml-2 px-2 py-0.5 bg-red-500/20 text-red-400 text-xs rounded-full border border-red-500/30">
              Без цензуры
            </span>
          )}
        </h3>
        
        <div className="space-y-4">
          {/* Presets */}
          {!nsfw && (
            <div>
              <label className="block text-sm text-gray-400 mb-2">Быстрые шаблоны</label>
              <div className="flex flex-wrap gap-2">
                {textPresets.map((preset, i) => (
                  <button
                    key={i}
                    onClick={() => handlePreset(preset.prompt)}
                    className="px-3 py-1.5 bg-gray-700/30 border border-gray-600/30 text-gray-400 rounded-lg text-sm hover:bg-gray-700/50 hover:text-gray-300 transition-all"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm text-gray-400 mb-2">
              {nsfw ? 'Ваш запрос (без ограничений)' : 'Описание / Промпт'}
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={nsfw 
                ? "Введите любой запрос без ограничений..." 
                : "Опишите, какой текст вы хотите сгенерировать..."}
              className="w-full h-32 bg-gray-900/50 border border-gray-600/50 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/25 resize-none transition-all"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleGenerate}
              disabled={loading || !prompt.trim()}
              className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-medium hover:from-purple-500 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Генерация...
                </>
              ) : (
                <>
                  <span>🚀</span> Сгенерировать
                </>
              )}
            </button>

            {result && (
              <>
                <button
                  onClick={handleCopy}
                  className="px-4 py-2.5 bg-gray-700/50 text-gray-300 rounded-xl hover:bg-gray-600/50 transition-all flex items-center gap-2"
                >
                  📋 Копировать
                </button>
                <button
                  onClick={isSpeaking ? handleStopSpeaking : handleSpeak}
                  className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 ${
                    isSpeaking
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                      : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50'
                  }`}
                >
                  {isSpeaking ? '⏹ Стоп' : '🔊 Озвучить'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {result && (
        <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700/50">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium text-gray-400">Результат</h4>
            <div className="flex items-center gap-2">
              {isSpeaking && (
                <div className="flex gap-0.5 items-end h-4">
                  {[...Array(4)].map((_, i) => (
                    <div
                      key={i}
                      className="w-0.5 bg-purple-500 rounded-full animate-pulse"
                      style={{
                        height: `${Math.random() * 100}%`,
                        animationDelay: `${i * 0.15}s`,
                      }}
                    />
                  ))}
                </div>
              )}
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-gray-700/50 border border-gray-600/50 rounded-lg px-3 py-1.5 text-sm text-gray-300 focus:outline-none"
              >
                {voiceOptions.map(v => (
                  <option key={v.value} value={v.value}>{v.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="bg-gray-900/30 rounded-xl p-4">
            <p className="text-gray-200 whitespace-pre-wrap leading-relaxed text-sm">{result}</p>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
            <span>{result.length} символов</span>
            <span>{result.split(/\s+/).filter(Boolean).length} слов</span>
          </div>
        </div>
      )}
    </div>
  );
}
