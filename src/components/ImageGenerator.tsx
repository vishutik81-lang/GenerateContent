import { useState } from 'react';
import { generateImageUrl, imageStyles } from '../utils/api';

interface Props {
  nsfw: boolean;
}

const aspectRatios = [
  { label: '1:1', w: 1024, h: 1024 },
  { label: '16:9', w: 1280, h: 720 },
  { label: '9:16', w: 720, h: 1280 },
  { label: '4:3', w: 1024, h: 768 },
  { label: '3:4', w: 768, h: 1024 },
];

export default function ImageGenerator({ nsfw }: Props) {
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [style, setStyle] = useState('realistic');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [aspectRatio, setAspectRatio] = useState(0);
  const [history, setHistory] = useState<string[]>([]);

  const handleGenerate = () => {
    if (!prompt.trim()) return;
    setLoading(true);
    
    const styleSuffix = style !== 'realistic' ? `, ${style} style, ${style}` : '';
    const negSuffix = negativePrompt ? `, avoid: ${negativePrompt}` : '';
    const fullPrompt = `${prompt}${styleSuffix}${negSuffix}`;
    const { w, h } = aspectRatios[aspectRatio];
    const url = generateImageUrl(fullPrompt, nsfw, w, h);
    setImageUrl(url);
    setHistory(prev => [url, ...prev].slice(0, 8));
    
    setTimeout(() => setLoading(false), 5000);
  };

  const handleDownload = () => {
    if (imageUrl) {
      const link = document.createElement('a');
      link.href = imageUrl;
      link.download = `generated-image-${Date.now()}.png`;
      link.target = '_blank';
      link.click();
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700/50">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">🎨</span>
          Генерация изображений
          {nsfw && (
            <span className="ml-2 px-2 py-0.5 bg-red-500/20 text-red-400 text-xs rounded-full border border-red-500/30">
              Без цензуры
            </span>
          )}
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Описание изображения</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={nsfw
                ? "Опишите любое изображение без ограничений..."
                : "Опишите, какое изображение вы хотите создать..."}
              className="w-full h-24 bg-gray-900/50 border border-gray-600/50 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/25 resize-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Негативный промпт (что исключить)</label>
            <input
              type="text"
              value={negativePrompt}
              onChange={(e) => setNegativePrompt(e.target.value)}
              placeholder="blurry, low quality, distorted..."
              className="w-full bg-gray-900/50 border border-gray-600/50 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/25 transition-all text-sm"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Стиль</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {imageStyles.map(s => (
                <button
                  key={s.value}
                  onClick={() => setStyle(s.value)}
                  className={`px-3 py-2 rounded-lg text-sm transition-all flex items-center gap-1.5 ${
                    style === s.value
                      ? 'bg-purple-600/30 border border-purple-500/50 text-purple-300'
                      : 'bg-gray-700/30 border border-gray-600/30 text-gray-400 hover:bg-gray-700/50'
                  }`}
                >
                  <span>{s.icon}</span>
                  <span className="truncate">{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Соотношение сторон</label>
            <div className="flex gap-2">
              {aspectRatios.map((ar, i) => (
                <button
                  key={i}
                  onClick={() => setAspectRatio(i)}
                  className={`px-4 py-2 rounded-lg text-sm transition-all ${
                    aspectRatio === i
                      ? 'bg-purple-600/30 border border-purple-500/50 text-purple-300'
                      : 'bg-gray-700/30 border border-gray-600/30 text-gray-400 hover:bg-gray-700/50'
                  }`}
                >
                  {ar.label}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={!prompt.trim()}
            className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-medium hover:from-purple-500 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
          >
            <span>🖼️</span> Сгенерировать изображение
          </button>
        </div>
      </div>

      {imageUrl && (
        <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700/50">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-medium text-gray-400">Результат</h4>
            <div className="flex gap-2">
              <button
                onClick={handleGenerate}
                className="px-3 py-1.5 bg-purple-600/20 text-purple-400 rounded-lg hover:bg-purple-600/30 transition-all text-sm border border-purple-500/30"
              >
                🔄 Ещё вариант
              </button>
              <button
                onClick={handleDownload}
                className="px-3 py-1.5 bg-gray-700/50 text-gray-300 rounded-lg hover:bg-gray-600/50 transition-all text-sm flex items-center gap-1"
              >
                ⬇️ Скачать
              </button>
            </div>
          </div>
          <div className="relative rounded-xl overflow-hidden bg-gray-900/50">
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80 z-10">
                <div className="text-center">
                  <svg className="animate-spin h-8 w-8 text-purple-500 mx-auto mb-2" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  <p className="text-gray-400 text-sm">Генерация изображения...</p>
                  <p className="text-gray-500 text-xs mt-1">Обычно занимает 5-15 секунд</p>
                </div>
              </div>
            )}
            <img
              src={imageUrl}
              alt="Generated"
              className="w-full h-auto rounded-xl"
              onLoad={() => setLoading(false)}
              onError={() => setLoading(false)}
            />
          </div>
        </div>
      )}

      {history.length > 1 && (
        <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700/50">
          <h4 className="text-sm font-medium text-gray-400 mb-3">История генераций</h4>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {history.map((url, i) => (
              <button
                key={i}
                onClick={() => setImageUrl(url)}
                className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                  url === imageUrl ? 'border-purple-500' : 'border-transparent hover:border-gray-600'
                }`}
              >
                <img src={url} alt={`History ${i}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
