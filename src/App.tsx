import { useState } from 'react';
import TextGenerator from './components/TextGenerator';
import ImageGenerator from './components/ImageGenerator';
import VideoGenerator from './components/VideoGenerator';
import AudioGenerator from './components/AudioGenerator';
import MusicGenerator from './components/MusicGenerator';
import AvatarGenerator from './components/AvatarGenerator';

type Tab = 'text' | 'image' | 'video' | 'audio' | 'music' | 'avatar';

const tabs: { id: Tab; label: string; icon: string; description: string }[] = [
  { id: 'text', label: 'Текст', icon: '✍️', description: 'Генерация текста' },
  { id: 'image', label: 'Изображения', icon: '🎨', description: 'Генерация картинок' },
  { id: 'video', label: 'Видео', icon: '🎬', description: 'Генерация видео' },
  { id: 'audio', label: 'Аудио', icon: '🔊', description: 'Text-to-Speech' },
  { id: 'music', label: 'Музыка', icon: '🎵', description: 'Генерация музыки' },
  { id: 'avatar', label: 'Аватар', icon: '👤', description: 'Генерация аватара' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('image');
  const [nsfwMode, setNsfwMode] = useState(false);
  const [showNsfwConfirm, setShowNsfwConfirm] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleNsfwToggle = () => {
    if (!nsfwMode) {
      setShowNsfwConfirm(true);
    } else {
      setNsfwMode(false);
    }
  };

  const confirmNsfw = () => {
    setNsfwMode(true);
    setShowNsfwConfirm(false);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'text': return <TextGenerator nsfw={nsfwMode} />;
      case 'image': return <ImageGenerator nsfw={nsfwMode} />;
      case 'video': return <VideoGenerator nsfw={nsfwMode} />;
      case 'audio': return <AudioGenerator nsfw={nsfwMode} />;
      case 'music': return <MusicGenerator nsfw={nsfwMode} />;
      case 'avatar': return <AvatarGenerator nsfw={nsfwMode} />;
      default: return <ImageGenerator nsfw={nsfwMode} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 text-white">
      {/* NSFW Confirmation Modal */}
      {showNsfwConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-gray-800 rounded-2xl p-6 max-w-md w-full border border-red-500/30 shadow-2xl shadow-red-500/10">
            <div className="text-center">
              <div className="text-4xl mb-4">⚠️</div>
              <h3 className="text-xl font-bold text-white mb-2">Подтверждение</h3>
              <p className="text-gray-400 mb-6">
                Вы включаете режим генерации без цензуры. Контент может содержать материалы 
                для взрослой аудитории. Подтвердите, что вам исполнилось 18 лет.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowNsfwConfirm(false)}
                  className="flex-1 px-4 py-2.5 bg-gray-700 text-gray-300 rounded-xl hover:bg-gray-600 transition-all"
                >
                  Отмена
                </button>
                <button
                  onClick={confirmNsfw}
                  className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-500 transition-all font-medium"
                >
                  Подтверждаю (18+)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile menu button */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-40 p-2 bg-gray-800/80 backdrop-blur rounded-lg border border-gray-700/50"
      >
        <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          {sidebarOpen ? (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          )}
        </svg>
      </button>

      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className={`fixed lg:sticky top-0 left-0 h-screen w-72 bg-gray-900/80 backdrop-blur-xl border-r border-gray-800/50 flex flex-col z-30 transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}>
          {/* Logo */}
          <div className="p-6 border-b border-gray-800/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center text-xl">
                ✨
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">AI Generator</h1>
                <p className="text-xs text-gray-500">Content Studio</p>
              </div>
            </div>
          </div>

          {/* NSFW Toggle */}
          <div className="px-4 py-4 border-b border-gray-800/50">
            <div className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
              nsfwMode 
                ? 'bg-red-500/10 border-red-500/30' 
                : 'bg-gray-800/50 border-gray-700/30'
            }`}>
              <div className="flex items-center gap-2">
                <span className="text-lg">{nsfwMode ? '🔓' : '🔒'}</span>
                <div>
                  <p className={`text-sm font-medium ${nsfwMode ? 'text-red-400' : 'text-gray-300'}`}>
                    {nsfwMode ? 'Без цензуры' : 'Обычный режим'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {nsfwMode ? 'Без ограничений' : 'Стандартный фильтр'}
                  </p>
                </div>
              </div>
              <button
                onClick={handleNsfwToggle}
                className={`relative w-12 h-6 rounded-full transition-all ${
                  nsfwMode ? 'bg-red-500' : 'bg-gray-600'
                }`}
              >
                <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                  nsfwMode ? 'left-6' : 'left-0.5'
                }`} />
              </button>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left ${
                  activeTab === tab.id
                    ? 'bg-purple-600/20 border border-purple-500/30 text-purple-300'
                    : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 border border-transparent'
                }`}
              >
                <span className="text-xl">{tab.icon}</span>
                <div>
                  <p className="text-sm font-medium">{tab.label}</p>
                  <p className="text-xs text-gray-500">{tab.description}</p>
                </div>
              </button>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-gray-800/50">
            <div className="text-center">
              <p className="text-xs text-gray-500">
                Powered by Pollinations.ai & Web APIs
              </p>
              <p className="text-xs text-gray-600 mt-1">
                Бесплатная генерация контента
              </p>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          {/* Header */}
          <header className="sticky top-0 z-20 bg-gray-900/80 backdrop-blur-xl border-b border-gray-800/50 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="lg:ml-0 ml-12">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <span className="text-2xl">{tabs.find(t => t.id === activeTab)?.icon}</span>
                  {tabs.find(t => t.id === activeTab)?.label}
                </h2>
                <p className="text-sm text-gray-400 mt-0.5">
                  {tabs.find(t => t.id === activeTab)?.description}
                  {nsfwMode && (
                    <span className="ml-2 inline-flex items-center px-2 py-0.5 bg-red-500/20 text-red-400 text-xs rounded-full">
                      🔓 Без цензуры
                    </span>
                  )}
                </p>
              </div>
              
              {/* Quick mode indicator */}
              <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-sm ${
                nsfwMode 
                  ? 'bg-red-500/10 text-red-400 border border-red-500/30' 
                  : 'bg-green-500/10 text-green-400 border border-green-500/30'
              }`}>
                <div className={`w-2 h-2 rounded-full ${nsfwMode ? 'bg-red-400' : 'bg-green-400'}`} />
                {nsfwMode ? 'NSFW' : 'SFW'}
              </div>
            </div>
          </header>

          {/* Content */}
          <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto">
            {renderContent()}

            {/* Info Banner */}
            <div className="mt-8 bg-gray-800/30 rounded-2xl p-5 border border-gray-700/30">
              <div className="flex items-start gap-3">
                <span className="text-xl">ℹ️</span>
                <div>
                  <h4 className="text-sm font-medium text-gray-300 mb-1">О сервисе</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Приложение использует бесплатные API для генерации контента. 
                    Изображения генерируются через <strong className="text-gray-400">Pollinations.ai</strong> (Flux/SDXL модели). 
                    Аудио создаётся через <strong className="text-gray-400">Web Speech API</strong>. 
                    Музыка генерируется с помощью <strong className="text-gray-400">Web Audio API</strong>. 
                    Текст обрабатывается через <strong className="text-gray-400">Hugging Face Inference API</strong>. 
                    Все сервисы бесплатны и не требуют API ключей для базового использования.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
