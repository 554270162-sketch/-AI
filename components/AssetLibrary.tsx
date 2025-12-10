import React from 'react';
import { Language, Theme, GeneratedAsset } from '../types';
import { getTranslation } from '../locales';

interface AssetLibraryProps {
    language: Language;
    theme: Theme;
    assets: GeneratedAsset[];
}

const AssetLibrary: React.FC<AssetLibraryProps> = ({ language, theme, assets }) => {
    const t = getTranslation(language);
    
    const bgColor = theme === 'dark' ? 'bg-[#0f0f12]' : 'bg-slate-50';
    const cardBg = theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200 shadow-sm hover:shadow-md';
    const textColor = theme === 'dark' ? 'text-white' : 'text-gray-900';
    const subText = theme === 'dark' ? 'text-gray-400' : 'text-gray-500';

    return (
        <div className={`flex flex-col h-full w-full p-4 md:p-8 ${bgColor} ${textColor} transition-colors duration-300 overflow-y-auto`}>
            <h2 className="text-xl md:text-2xl font-bold mb-4 md:mb-6">{t.nav.assets}</h2>

            {assets.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center opacity-50">
                    <span className="text-6xl mb-4">📦</span>
                    <p>{t.assets.empty}</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 pb-20 md:pb-0">
                    {assets.map((asset) => (
                        <div key={asset.id} className={`rounded-xl overflow-hidden border ${cardBg} transition-all`}>
                            <div className="aspect-square bg-gray-900 relative group">
                                {asset.type === 'image' && (
                                    <img src={asset.url} alt="asset" className="w-full h-full object-cover" />
                                )}
                                {asset.type === 'video' && (
                                    <video src={asset.url} controls className="w-full h-full object-cover" />
                                )}
                                {asset.type === 'audio' && (
                                    <div className="w-full h-full flex items-center justify-center bg-gray-800">
                                        <audio src={asset.url} controls className="w-[90%]" />
                                    </div>
                                )}
                                
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                     <a href={asset.url} download className="p-2 bg-white text-black rounded-full hover:bg-gray-200">
                                        ⬇️
                                     </a>
                                </div>
                            </div>
                            <div className="p-3">
                                <div className="flex justify-between items-center mb-1">
                                    <span className={`text-xs uppercase font-bold px-2 py-0.5 rounded bg-brand-500/20 text-brand-500`}>
                                        {asset.type}
                                    </span>
                                    <span className={`text-xs ${subText}`}>
                                        {new Date(asset.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <p className={`text-sm truncate ${subText}`} title={asset.prompt}>
                                    {asset.prompt || "Captured Media"}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AssetLibrary;