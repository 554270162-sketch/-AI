import React from 'react';
import { getAvailableModels } from '../constants';
import { ModelProvider, Language } from '../types';
import { getTranslation } from '../locales';

interface ModelSelectorProps {
  selectedModel: ModelProvider;
  onSelect: (model: ModelProvider) => void;
  language: Language;
}

const ModelSelector: React.FC<ModelSelectorProps> = ({ selectedModel, onSelect, language }) => {
  const t = getTranslation(language);
  const models = getAvailableModels(language);

  return (
    <div className="mb-6">
      <label className="block text-sm font-medium text-gray-400 mb-2">
        {t.modelSelector.label}
      </label>
      <div className="relative">
        <select
          value={selectedModel}
          onChange={(e) => onSelect(e.target.value as ModelProvider)}
          className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
        >
          {models.map((model) => (
            <option key={model.id} value={model.id}>
              {model.name} {!model.available ? t.modelSelector.preview : ''}
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-gray-400">
          <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
            <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
          </svg>
        </div>
      </div>
      {selectedModel !== ModelProvider.GEMINI && (
        <p className="mt-2 text-xs text-yellow-500">
          {t.modelSelector.waitlist.replace('{model}', selectedModel)}
        </p>
      )}
    </div>
  );
};

export default ModelSelector;