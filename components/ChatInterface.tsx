import React, { useState, useEffect, useRef } from 'react';
import { Chat, GenerateContentResponse } from "@google/genai";
import { createChatSession } from '../services/geminiService';
import { ChatMessage, Language, Theme } from '../types';
import { getTranslation } from '../locales';

interface ChatInterfaceProps {
    language: Language;
    theme: Theme;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ language, theme }) => {
    const t = getTranslation(language);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const chatSessionRef = useRef<Chat | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Initialize chat session on mount
        chatSessionRef.current = createChatSession();
        setMessages([{
            role: 'model',
            text: t.chat.welcome,
            timestamp: Date.now()
        }]);
    }, [language]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || !chatSessionRef.current) return;

        const userMsg: ChatMessage = { role: 'user', text: input, timestamp: Date.now() };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        try {
            const result = await chatSessionRef.current.sendMessageStream({ message: input });
            
            let fullResponse = "";
            // Create a placeholder for the model response
            setMessages(prev => [...prev, { role: 'model', text: '', timestamp: Date.now() }]);

            for await (const chunk of result) {
                const c = chunk as GenerateContentResponse;
                if (c.text) {
                    fullResponse += c.text;
                    setMessages(prev => {
                        const newArr = [...prev];
                        newArr[newArr.length - 1].text = fullResponse;
                        return newArr;
                    });
                }
            }
        } catch (error) {
            console.error("Chat Error", error);
            setMessages(prev => [...prev, { role: 'model', text: "Sorry, I encountered an error.", timestamp: Date.now() }]);
        } finally {
            setIsTyping(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const bgColor = theme === 'dark' ? 'bg-[#0f0f12]' : 'bg-slate-50';
    const msgUserBg = theme === 'dark' ? 'bg-brand-600 text-white' : 'bg-brand-500 text-white';
    const msgModelBg = theme === 'dark' ? 'bg-gray-800 text-gray-200' : 'bg-white text-gray-800 border border-gray-200 shadow-sm';
    const inputBg = theme === 'dark' ? 'bg-gray-800 text-white border-gray-700' : 'bg-white text-gray-900 border-gray-300';

    return (
        <div className={`flex flex-col h-full w-full ${bgColor} transition-colors duration-300`}>
             <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.role === 'model' && (
                             <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-xs font-bold text-white mr-2 mt-1">
                                AI
                             </div>
                        )}
                        <div className={`max-w-[80%] rounded-2xl px-5 py-3 whitespace-pre-wrap leading-relaxed ${msg.role === 'user' ? msgUserBg : msgModelBg}`}>
                            {msg.text}
                        </div>
                    </div>
                ))}
                {isTyping && (
                    <div className="flex justify-start">
                         <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center mr-2">...</div>
                         <div className={`rounded-2xl px-5 py-3 ${msgModelBg} italic text-sm opacity-70`}>
                            {t.chat.thinking}
                         </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
             </div>
             
             <div className={`p-4 border-t ${theme === 'dark' ? 'border-gray-800' : 'border-gray-200'}`}>
                <div className="relative">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={t.chat.placeholder}
                        className={`w-full rounded-xl pl-4 pr-12 py-3 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none h-14 ${inputBg}`}
                    />
                    <button 
                        onClick={handleSend}
                        disabled={!input.trim() || isTyping}
                        className="absolute right-2 top-2 p-2 text-brand-500 hover:text-brand-400 transition-colors disabled:opacity-50"
                    >
                        <svg className="w-6 h-6 transform rotate-90" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                        </svg>
                    </button>
                </div>
             </div>
        </div>
    );
};

export default ChatInterface;