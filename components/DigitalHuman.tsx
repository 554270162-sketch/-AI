import React, { useRef, useState, useEffect } from 'react';
import { Language, Theme, GeneratedAsset } from '../types';
import { getTranslation } from '../locales';

interface DigitalHumanProps {
    language: Language;
    theme: Theme;
    onCaptureImage: (file: File) => void;
    onSaveAsset: (asset: GeneratedAsset) => void;
}

const DigitalHuman: React.FC<DigitalHumanProps> = ({ language, theme, onCaptureImage, onSaveAsset }) => {
    const t = getTranslation(language);
    const videoRef = useRef<HTMLVideoElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [isCameraOn, setIsCameraOn] = useState(false);
    const [isRecordingAudio, setIsRecordingAudio] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);

    const bgColor = theme === 'dark' ? 'bg-[#0f0f12]' : 'bg-slate-50';
    const cardBg = theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200 shadow-sm';
    const textColor = theme === 'dark' ? 'text-white' : 'text-gray-900';

    const startCamera = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
            setIsCameraOn(true);
        } catch (err) {
            alert(t.digital.cameraError);
            console.error(err);
        }
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
            if (videoRef.current) videoRef.current.srcObject = null;
            setIsCameraOn(false);
        }
    };

    const takePhoto = () => {
        if (!videoRef.current) return;
        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(videoRef.current, 0, 0);
        
        canvas.toBlob((blob) => {
            if (blob) {
                const file = new File([blob], `capture-${Date.now()}.png`, { type: 'image/png' });
                onCaptureImage(file);
                
                const asset: GeneratedAsset = {
                    id: Date.now().toString(),
                    type: 'image',
                    url: URL.createObjectURL(blob),
                    prompt: 'Digital Human Capture',
                    createdAt: Date.now()
                };
                onSaveAsset(asset);
                alert(t.status.assetSaved);
            }
        }, 'image/png');
    };

    const toggleAudio = async () => {
        if (isRecordingAudio) {
            mediaRecorderRef.current?.stop();
            setIsRecordingAudio(false);
        } else {
            try {
                const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
                const mediaRecorder = new MediaRecorder(audioStream);
                mediaRecorderRef.current = mediaRecorder;
                audioChunksRef.current = [];

                mediaRecorder.ondataavailable = (event) => {
                    audioChunksRef.current.push(event.data);
                };

                mediaRecorder.onstop = () => {
                    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
                    const audioUrl = URL.createObjectURL(audioBlob);
                    const asset: GeneratedAsset = {
                        id: Date.now().toString(),
                        type: 'audio',
                        url: audioUrl,
                        prompt: 'Voice Recording',
                        createdAt: Date.now()
                    };
                    onSaveAsset(asset);
                    audioStream.getTracks().forEach(track => track.stop());
                    alert(t.status.assetSaved);
                };

                mediaRecorder.start();
                setIsRecordingAudio(true);
            } catch (err) {
                alert(t.digital.micError);
            }
        }
    };

    useEffect(() => {
        return () => {
            stopCamera();
        };
    }, []);

    return (
        <div className={`flex flex-col h-full w-full p-4 md:p-8 ${bgColor} ${textColor} transition-colors duration-300 overflow-y-auto`}>
            <h2 className="text-xl md:text-2xl font-bold mb-4 md:mb-6">{t.nav.digitalHuman}</h2>
            
            <div className="flex flex-col gap-6 pb-20">
                {/* Camera Section */}
                <div className={`p-4 md:p-6 rounded-2xl border ${cardBg} flex flex-col items-center`}>
                    <div className="w-full aspect-video bg-black rounded-xl overflow-hidden relative mb-4">
                        <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                        {!isCameraOn && (
                            <div className="absolute inset-0 flex items-center justify-center text-gray-500">
                                📷 Camera Off
                            </div>
                        )}
                    </div>
                    
                    <div className="flex flex-wrap justify-center gap-3">
                        {!isCameraOn ? (
                            <button onClick={startCamera} className="px-6 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-lg transition w-full md:w-auto">
                                {t.digital.cameraStart}
                            </button>
                        ) : (
                            <>
                                <button onClick={takePhoto} className="px-6 py-2 bg-white text-gray-900 hover:bg-gray-100 font-bold rounded-lg transition border border-gray-200 w-full md:w-auto">
                                    📸 {t.digital.capturePhoto}
                                </button>
                                <button onClick={stopCamera} className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg transition w-full md:w-auto">
                                    {t.digital.cameraStop}
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* Audio Section */}
                <div className={`p-6 rounded-2xl border ${cardBg} flex flex-col items-center justify-center`}>
                    <div className={`w-24 h-24 md:w-32 md:h-32 rounded-full flex items-center justify-center mb-6 transition-all ${isRecordingAudio ? 'bg-red-500/20 animate-pulse' : 'bg-gray-700/20'}`}>
                        <span className="text-3xl md:text-4xl">🎙️</span>
                    </div>
                    <button 
                        onClick={toggleAudio} 
                        className={`px-8 py-3 rounded-full font-bold text-lg transition-all w-full md:w-auto ${isRecordingAudio ? 'bg-red-600 hover:bg-red-500 text-white' : 'bg-brand-600 hover:bg-brand-500 text-white'}`}
                    >
                        {isRecordingAudio ? t.digital.stopAudio : t.digital.captureAudio}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DigitalHuman;