import { useState } from 'react';
import { generateAvatarUrl } from '../utils/api';

interface Props {
  nsfw: boolean;
}

const avatarStyles = [
  { value: 'realistic', label: 'Реалистичный', icon: '📷' },
  { value: 'anime', label: 'Аниме', icon: '🎌' },
  { value: 'cartoon', label: 'Мультяшный', icon: '🎨' },
  { value: 'pixel', label: 'Пиксель-арт', icon: '👾' },
  { value: 'fantasy', label: 'Фэнтези', icon: '🧙' },
  { value: 'cyberpunk', label: 'Киберпанк', icon: '🤖' },
];

export default function AvatarGenerator({ nsfw }: Props) {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('realistic');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [variations, setVariations] = useState<string[]>([]);

  const handleGenerate = () => {
    if (!prompt.trim()) return;
    setLoading(true);
    
    const url = generateAvatarUrl(prompt, style, nsfw);
    setAvatarUrl(url);
    
    // Generate variations
    const vars: string[] = [];
    for (let i = 0; i < 3; i++) {
      vars.push(generateAvatarUrl(`${prompt}, variation ${i + 1}`, style, nsfw));
    }
    setVariations(vars);
    
    setTimeout(() => setLoading(false), 3000);
  };

  const handleDownload = (url: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `avatar-${Date.now()}.png`;
    link.target = '_blank';
    link.click();
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700/50">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">👤</span>
          Генерация аватара
          {nsfw && (
            <span className="ml-2 px-2 py-0.5 bg-red-500/20 text-red-400 text-xs rounded-full border border-red-500/30">
              Без цензуры
            </span>
          )}
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Описание персонажа</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={nsfw
                ? "Опишите любого персонажа без ограничений..."
                : "Опишите внешность, стиль одежды, настроение персонажа..."}
              className="w-full h-24 bg-gray-900/50 border border-gray-600/50 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/25 resize-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Стиль аватара</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {avatarStyles.map(s => (
                <button
                  key={s.value}
                  onClick={() => setStyle(s.value)}
                  className={`px-3 py-2.5 rounded-lg text-sm transition-all flex items-center gap-2 ${
                    style === s.value
                      ? 'bg-purple-600/30 border border-purple-500/50 text-purple-300'
                      : 'bg-gray-700/30 border border-gray-600/30 text-gray-400 hover:bg-gray-700/50'
                  }`}
                >
                  <span className="text-lg">{s.icon}</span>
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={!prompt.trim()}
            className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-medium hover:from-purple-500 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
          >
            <span>🎭</span> Сгенерировать аватар
          </button>
        </div>
      </div>

      {avatarUrl && (
        <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700/50">
          <h4 className="text-sm font-medium text-gray-400 mb-4">Основной аватар</h4>
          <div className="flex flex-col items-center">
            <div className="relative w-64 h-64 rounded-2xl overflow-hidden bg-gray-900/50 border border-gray-700/50">
              {loading && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80 z-10">
                  <svg className="animate-spin h-8 w-8 text-purple-500" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                </div>
              )}
              <img
                src={avatarUrl}
                alt="Avatar"
                className="w-full h-full object-cover"
                onLoad={() => setLoading(false)}
              />
            </div>
            <button
              onClick={() => handleDownload(avatarUrl)}
              className="mt-4 px-4 py-2 bg-gray-700/50 text-gray-300 rounded-lg hover:bg-gray-600/50 transition-all text-sm flex items-center gap-2"
            >
              ⬇️ Скачать аватар
            </button>
          </div>
        </div>
      )}

      {variations.length > 0 && (
        <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700/50">
          <h4 className="text-sm font-medium text-gray-400 mb-4">Вариации</h4>
          <div className="grid grid-cols-3 gap-3">
            {variations.map((url, i) => (
              <div key={i} className="relative group">
                <div className="aspect-square rounded-xl overflow-hidden bg-gray-900/50 border border-gray-700/30">
                  <img
                    src={url}
                    alt={`Variation ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <button
                  onClick={() => handleDownload(url)}
                  className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl"
                >
                  <span className="text-white text-sm">⬇️ Скачать</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
