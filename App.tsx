import React, { useState, useRef, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ModelSelector from './components/ModelSelector';
import ChatInterface from './components/ChatInterface';
import DigitalHuman from './components/DigitalHuman';
import AssetLibrary from './components/AssetLibrary';
import { GenerationMode, ModelProvider, GeneratedAsset, Language, Theme } from './types';
import { getAspectRatios, getVideoResolutions } from './constants';
import { generateImage, editImageWithPrompt, generateVideoFromImage, fileToBase64 } from './services/geminiService';
import { getTranslation } from './locales';

const App: React.FC = () => {
  const [currentMode, setCurrentMode] = useState<GenerationMode>(GenerationMode.TEXT_TO_IMAGE);
  const [selectedModel, setSelectedModel] = useState<ModelProvider>(ModelProvider.GEMINI);
  const [language, setLanguage] = useState<Language>('zh-CN');
  const [theme, setTheme] = useState<Theme>('dark');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<'settings' | 'preview'>('settings');
  
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [videoResolution, setVideoResolution] = useState('720p');
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedAsset, setGeneratedAsset] = useState<GeneratedAsset | null>(null);
  const [assets, setAssets] = useState<GeneratedAsset[]>([]); 
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = getTranslation(language);

  // Apply body background based on theme
  useEffect(() => {
    document.body.className = theme === 'dark' ? 'bg-[#0f0f12]' : 'bg-slate-50';
  }, [theme]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      handleSetFile(file);
    }
  };

  const handleSetFile = (file: File) => {
    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setGeneratedAsset(null);
  }

  const handleSelectKey = async () => {
    try {
      if (window.aistudio) {
        await window.aistudio.openSelectKey();
      }
    } catch (e) {
      console.error("Failed to open key selector", e);
    }
  };

  const saveAsset = (asset: GeneratedAsset) => {
      setAssets(prev => [asset, ...prev]);
  };

  const handleGenerate = async () => {
    if (!prompt && currentMode !== GenerationMode.IMAGE_TO_VIDEO) {
      setError(t.errors.enterPrompt);
      return;
    }
    
    if ((currentMode === GenerationMode.IMAGE_TO_IMAGE || currentMode === GenerationMode.IMAGE_TO_VIDEO) && !selectedFile) {
      setError(t.errors.uploadImage);
      return;
    }

    setIsGenerating(true);
    setError(null);
    setGeneratedAsset(null);
    
    // Switch to preview tab on mobile automatically
    setMobileTab('preview');

    try {
      let resultUrl = '';
      let type: 'image' | 'video' = 'image';

      if (currentMode === GenerationMode.TEXT_TO_IMAGE) {
        resultUrl = await generateImage(prompt, aspectRatio);
      } else if (currentMode === GenerationMode.IMAGE_TO_IMAGE) {
        if (!selectedFile) throw new Error("File missing");
        const base64 = await fileToBase64(selectedFile);
        resultUrl = await editImageWithPrompt(base64, prompt, selectedFile.type);
      } else if (currentMode === GenerationMode.IMAGE_TO_VIDEO) {
        if (!selectedFile) throw new Error("File missing");
        type = 'video';
        const base64 = await fileToBase64(selectedFile);
        resultUrl = await generateVideoFromImage(base64, selectedFile.type, prompt, videoResolution);
      }
      
      const newAsset: GeneratedAsset = {
        id: Date.now().toString(),
        type,
        url: resultUrl,
        prompt,
        createdAt: Date.now(),
      };

      setGeneratedAsset(newAsset);
      saveAsset(newAsset); 

    } catch (err: any) {
      console.error(err);
      if (err.message === 'API_KEY_REQUIRED') {
         setError("API_KEY_REQUIRED");
      } else {
        setError(err.message || t.errors.unexpected);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  // Determine Dynamic Styles based on Theme
  const mainBg = theme === 'dark' ? 'bg-[#0f0f12] text-white' : 'bg-slate-50 text-gray-900';
  const panelBorder = theme === 'dark' ? 'border-gray-800' : 'border-gray-200';
  const controlsBg = theme === 'dark' ? 'bg-[#0f0f12]' : 'bg-white';
  const inputBg = theme === 'dark' ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-900';
  const labelColor = theme === 'dark' ? 'text-gray-400' : 'text-gray-600';
  const mobileHeaderBg = theme === 'dark' ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200 shadow-sm';

  return (
    <div className={`flex h-[100dvh] w-full overflow-hidden transition-colors duration-300 ${mainBg}`}>
      
      {/* Sidebar (Responsive Drawer) */}
      <Sidebar 
        currentMode={currentMode} 
        onModeChange={(mode) => {
          setCurrentMode(mode);
          setError(null);
          setMobileTab('settings'); // Reset to settings tab when mode changes
        }} 
        language={language}
        onLanguageChange={setLanguage}
        theme={theme}
        onThemeChange={setTheme}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Content Router */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        
        {/* Mobile Header */}
        <div className={`md:hidden flex items-center justify-between p-4 border-b z-20 shrink-0 ${mobileHeaderBg}`}>
            <div className="flex items-center space-x-2">
                 <div className="w-8 h-8 bg-gradient-to-br from-brand-500 to-purple-600 rounded-lg flex items-center justify-center font-bold text-white text-sm">
                    小
                 </div>
                 <span className="font-bold text-lg">{t.appName}</span>
            </div>
            <button 
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 -mr-2 text-gray-500 hover:text-brand-500"
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
            </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">

            {/* VIEW 1: Chat Assistant */}
            {currentMode === GenerationMode.CHAT_ASSISTANT && (
                <ChatInterface language={language} theme={theme} />
            )}

            {/* VIEW 2: Digital Human */}
            {currentMode === GenerationMode.DIGITAL_HUMAN && (
                <DigitalHuman 
                    language={language} 
                    theme={theme} 
                    onCaptureImage={(file) => {
                        handleSetFile(file);
                        setCurrentMode(GenerationMode.IMAGE_TO_VIDEO);
                        setMobileTab('settings');
                    }}
                    onSaveAsset={saveAsset}
                />
            )}

            {/* VIEW 3: Assets */}
            {currentMode === GenerationMode.ASSETS && (
                <AssetLibrary language={language} theme={theme} assets={assets} />
            )}

            {/* VIEW 4: Generation Modes (Standard) */}
            {(currentMode === GenerationMode.TEXT_TO_IMAGE || 
            currentMode === GenerationMode.IMAGE_TO_IMAGE || 
            currentMode === GenerationMode.IMAGE_TO_VIDEO) && (
            <>
                {/* Mobile Tabs for Switching between Settings and Preview */}
                <div className={`md:hidden flex border-b shrink-0 ${panelBorder} ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
                    <button 
                        onClick={() => setMobileTab('settings')}
                        className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${mobileTab === 'settings' ? 'border-brand-500 text-brand-500' : 'border-transparent text-gray-500'}`}
                    >
                        {t.mobile.settings}
                    </button>
                    <button 
                        onClick={() => setMobileTab('preview')}
                        className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${mobileTab === 'preview' ? 'border-brand-500 text-brand-500' : 'border-transparent text-gray-500'}`}
                    >
                        {t.mobile.preview}
                    </button>
                </div>

                {/* Controls Panel (Desktop: Sidebar, Mobile: Tab 1) */}
                <div className={`
                    w-full md:w-[400px] p-4 md:p-6 overflow-y-auto flex-col gap-6 transition-colors duration-300
                    ${panelBorder} ${controlsBg} md:border-r
                    ${mobileTab === 'settings' ? 'flex' : 'hidden md:flex'}
                `}>
                <ModelSelector selectedModel={selectedModel} onSelect={setSelectedModel} language={language} />

                {/* Reference Image Upload */}
                {(currentMode === GenerationMode.IMAGE_TO_IMAGE || currentMode === GenerationMode.IMAGE_TO_VIDEO) && (
                    <div className="space-y-2">
                    <label className={`block text-sm font-medium ${labelColor}`}>{t.controls.uploadLabel}</label>
                    <div 
                        className={`border-2 border-dashed rounded-xl p-4 md:p-6 flex flex-col items-center justify-center cursor-pointer transition-colors hover:border-brand-500 ${previewUrl ? 'border-brand-500' : 'border-gray-500/30'}`}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        {previewUrl ? (
                        <img src={previewUrl} alt="Preview" className="max-h-32 md:max-h-48 rounded-lg shadow-md object-contain" />
                        ) : (
                        <div className="text-center">
                            <span className="text-3xl md:text-4xl block mb-2">📂</span>
                            <span className={`text-sm ${labelColor}`}>{t.controls.clickToUpload}</span>
                        </div>
                        )}
                        <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="image/*"
                        onChange={handleFileChange}
                        />
                    </div>
                    </div>
                )}

                {/* Prompt Input */}
                <div className="space-y-2">
                    <label className={`block text-sm font-medium ${labelColor}`}>
                    {currentMode === GenerationMode.IMAGE_TO_VIDEO ? t.controls.motionPromptLabel : t.controls.promptLabel}
                    </label>
                    <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={currentMode === GenerationMode.IMAGE_TO_VIDEO 
                        ? t.controls.motionPromptPlaceholder
                        : t.controls.promptPlaceholder}
                    className={`w-full h-24 md:h-32 rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none ${inputBg}`}
                    />
                </div>

                {/* Settings */}
                <div className="grid grid-cols-2 gap-4">
                    {currentMode !== GenerationMode.IMAGE_TO_VIDEO && (
                    <div className="space-y-2">
                        <label className={`block text-sm font-medium ${labelColor}`}>{t.controls.aspectRatio}</label>
                        <select 
                        value={aspectRatio}
                        onChange={(e) => setAspectRatio(e.target.value)}
                        className={`w-full rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 ${inputBg}`}
                        >
                        {getAspectRatios(language).map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                        </select>
                    </div>
                    )}
                    
                    {currentMode === GenerationMode.IMAGE_TO_VIDEO && (
                    <div className="space-y-2">
                        <label className={`block text-sm font-medium ${labelColor}`}>{t.controls.resolution}</label>
                        <select 
                        value={videoResolution}
                        onChange={(e) => setVideoResolution(e.target.value)}
                        className={`w-full rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 ${inputBg}`}
                        >
                        {getVideoResolutions(language).map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                        </select>
                    </div>
                    )}
                </div>

                {/* Generate Button */}
                <div className="mt-auto pt-4 space-y-3 pb-20 md:pb-0">
                    {error && error === 'API_KEY_REQUIRED' ? (
                        <div className="bg-yellow-900/30 border border-yellow-700 p-4 rounded-xl">
                        <p className="text-yellow-500 text-sm mb-2">{t.controls.apiKeyRequired}</p>
                        <button
                            onClick={handleSelectKey}
                            className="w-full bg-yellow-600 hover:bg-yellow-500 text-white font-bold py-3 px-4 rounded-xl transition-all"
                        >
                            {t.controls.selectKey}
                        </button>
                        </div>
                    ) : error ? (
                    <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg text-sm">
                        {error}
                    </div>
                    ) : null}

                    <button
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all transform active:scale-95 flex items-center justify-center space-x-2
                        ${isGenerating 
                        ? 'bg-gray-700 cursor-not-allowed' 
                        : 'bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 shadow-brand-500/25'
                        }`}
                    >
                    {isGenerating ? (
                        <>
                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>{t.controls.generating}</span>
                        </>
                    ) : (
                        <>
                        <span>✨ {t.controls.generate}</span>
                        </>
                    )}
                    </button>
                </div>
                </div>

                {/* Preview / Result Panel (Desktop: Main, Mobile: Tab 2) */}
                <div className={`
                    flex-1 flex flex-col items-center justify-center overflow-hidden relative 
                    ${theme === 'dark' ? 'bg-black' : 'bg-gray-100'}
                    ${mobileTab === 'preview' ? 'flex' : 'hidden md:flex'}
                `}>
                {/* Background Grid Pattern */}
                <div className="absolute inset-0 opacity-10 pointer-events-none" 
                    style={{ backgroundImage: `radial-gradient(${theme === 'dark' ? '#374151' : '#9ca3af'} 1px, transparent 1px)`, backgroundSize: '24px 24px' }}>
                </div>

                {generatedAsset ? (
                    <div className="relative w-full h-full flex flex-col items-center justify-center p-4 overflow-y-auto">
                    <div className={`border rounded-2xl p-2 shadow-2xl max-w-full max-h-[70vh] flex flex-col ${theme === 'dark' ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
                        {generatedAsset.type === 'image' ? (
                        <img 
                            src={generatedAsset.url} 
                            alt="Generated output" 
                            className="max-w-full max-h-full rounded-xl object-contain"
                        />
                        ) : (
                        <video 
                            src={generatedAsset.url} 
                            controls 
                            autoPlay 
                            loop 
                            className="max-w-full max-h-full rounded-xl"
                        />
                        )}
                    </div>
                    <div className="mt-6 flex space-x-4 mb-20 md:mb-0">
                        <a 
                        href={generatedAsset.url} 
                        download={`omnicreate-${Date.now()}.${generatedAsset.type === 'image' ? 'png' : 'mp4'}`}
                        className={`px-6 py-2 rounded-full font-medium transition-colors flex items-center space-x-2 ${theme === 'dark' ? 'bg-gray-800 hover:bg-gray-700 text-white' : 'bg-white hover:bg-gray-50 text-gray-900 shadow'}`}
                        >
                        <span>⬇️ {t.controls.download}</span>
                        </a>
                    </div>
                    </div>
                ) : (
                    <div className={`text-center z-10 px-4 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                    {isGenerating ? (
                        <div className="flex flex-col items-center">
                        <div className="w-16 h-16 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="text-lg font-medium text-brand-400 animate-pulse">
                            {t.status.processing.replace('{model}', selectedModel === ModelProvider.GEMINI ? 'Google AI' : selectedModel)}
                        </p>
                        </div>
                    ) : (
                        <div className="opacity-50">
                        <div className="text-6xl mb-4">🎨</div>
                        <p className="text-xl font-medium">{t.status.readyTitle}</p>
                        <p className="text-sm mt-2">{t.status.readyDesc}</p>
                        </div>
                    )}
                    </div>
                )}
                </div>
            </>
            )}

        </div>
      </main>
    </div>
  );
};

export default App;