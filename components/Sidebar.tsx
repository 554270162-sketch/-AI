import React from 'react';
import { GenerationMode, Language, Theme } from '../types';
import { getTranslation } from '../locales';

interface SidebarProps {
  currentMode: GenerationMode;
  onModeChange: (mode: GenerationMode) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  currentMode, 
  onModeChange, 
  language, 
  onLanguageChange,
  theme,
  onThemeChange,
  isOpen,
  onClose
}) => {
  const t = getTranslation(language);

  const menuItems = [
    { id: GenerationMode.TEXT_TO_IMAGE, label: t.nav.textToImage, icon: '🎨' },
    { id: GenerationMode.IMAGE_TO_IMAGE, label: t.nav.imageToImage, icon: '✨' },
    { id: GenerationMode.IMAGE_TO_VIDEO, label: t.nav.imageToVideo, icon: '🎥' },
    { id: GenerationMode.CHAT_ASSISTANT, label: t.nav.chatAssistant, icon: '🤖' },
    { id: GenerationMode.DIGITAL_HUMAN, label: t.nav.digitalHuman, icon: '👤' },
    { id: GenerationMode.ASSETS, label: t.nav.assets, icon: '📦' },
  ];

  // Colors
  const bgClass = theme === 'dark' ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200';
  const textClass = theme === 'dark' ? 'text-white' : 'text-gray-900';
  const itemActive = theme === 'dark' ? 'bg-brand-600 text-white' : 'bg-brand-500 text-white shadow-md';
  const itemInactive = theme === 'dark' ? 'text-gray-400 hover:bg-gray-800 hover:text-white' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900';
  const headerText = theme === 'dark' ? 'from-white to-gray-400' : 'from-gray-900 to-gray-600';

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <div className={`fixed top-0 left-0 h-full w-64 z-50 flex flex-col p-4 border-r transition-transform duration-300 md:translate-x-0 md:static ${bgClass} ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-brand-500 to-purple-600 rounded-lg flex items-center justify-center font-bold text-white text-lg shadow-lg">
              小
            </div>
            <h1 className={`text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r ${headerText}`}>
              {t.appName}
            </h1>
          </div>
          {/* Close button for mobile */}
          <button onClick={onClose} className="md:hidden text-gray-500 hover:text-brand-500">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onModeChange(item.id);
                onClose(); // Close sidebar on selection (mobile)
              }}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                currentMode === item.id ? itemActive : itemInactive
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="font-medium text-sm md:text-base">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Footer Settings */}
        <div className={`mt-auto space-y-4 pt-6 border-t ${theme === 'dark' ? 'border-gray-800' : 'border-gray-200'}`}>
          {/* Language Toggle */}
          <div className={`flex rounded-lg p-1 ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}>
            <button
              onClick={() => onLanguageChange('zh-CN')}
              className={`flex-1 py-1 text-xs font-medium rounded-md transition-colors ${
                language === 'zh-CN' 
                  ? (theme === 'dark' ? 'bg-gray-700 text-white shadow' : 'bg-white text-gray-900 shadow') 
                  : 'text-gray-400 hover:text-gray-500'
              }`}
            >
              中文
            </button>
            <button
              onClick={() => onLanguageChange('en-US')}
              className={`flex-1 py-1 text-xs font-medium rounded-md transition-colors ${
                language === 'en-US' 
                  ? (theme === 'dark' ? 'bg-gray-700 text-white shadow' : 'bg-white text-gray-900 shadow')
                  : 'text-gray-400 hover:text-gray-500'
              }`}
            >
              English
            </button>
          </div>

          {/* Theme Toggle */}
          <button
              onClick={() => onThemeChange(theme === 'dark' ? 'light' : 'dark')}
              className={`w-full py-2 rounded-lg text-xs flex items-center justify-center space-x-2 transition-colors ${
                  theme === 'dark' 
                  ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' 
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
              }`}
          >
              <span>{theme === 'dark' ? '🌙' : '☀️'}</span>
              <span>{theme === 'dark' ? t.theme.dark : t.theme.light}</span>
          </button>

          <p className="text-xs text-gray-500 text-center">
            {t.poweredBy}
          </p>
        </div>
      </div>
    </>
  );
};

export default Sidebar;