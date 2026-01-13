
import React, { useEffect, useState, useRef } from 'react';
import { generateAIVoiceover } from '../services/geminiService';
import { BlurStyle } from '../types';

interface VideoPreviewModalProps {
  videoId?: string;
  videoUrl?: string;
  isOpen: boolean;
  onClose: () => void;
  blurRegions?: Array<{ x: number; y: number; width: number; height: number }>;
  blurIntensity?: number;
  blurStyle?: BlurStyle;
  ratio?: string;
  lang?: string;
  voiceId?: string;
  script?: string;
  isMuted?: boolean;
}

export const VideoPreviewModal: React.FC<VideoPreviewModalProps> = ({ 
  videoId, 
  videoUrl, 
  isOpen, 
  onClose, 
  blurRegions = [], 
  blurIntensity = 50,
  blurStyle = 'gaussian',
  ratio = '16:9',
  lang = 'Burmese',
  voiceId = 'v1',
  script,
  isMuted = true
}) => {
  const [timeLeft, setTimeLeft] = useState(60);
  const [audioLoaded, setAudioLoaded] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const videoStageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isOpen) {
      setTimeLeft(60);
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            onClose();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      if (script) {
        playAIVoiceover(script);
      }
    }
    return () => {
      clearInterval(interval);
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
    };
  }, [isOpen, script]);

  const playAIVoiceover = async (textToSpeak: string) => {
    // Generate a impactful clip for the preview
    const previewText = textToSpeak.length > 400 ? textToSpeak.substring(0, 400) + "..." : textToSpeak;
    
    const audioData = await generateAIVoiceover(previewText, voiceId);
    if (audioData) {
      try {
        const bytes = decodeBase64(audioData);
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const buffer = await decodeAudioData(bytes, audioContextRef.current, 24000, 1);
        const source = audioContextRef.current.createBufferSource();
        source.buffer = buffer;
        source.connect(audioContextRef.current.destination);
        source.start();
        setAudioLoaded(true);
      } catch (err) {
        console.error("Audio Playback Error:", err);
      }
    }
  };

  const decodeBase64 = (base64: string) => {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  if (!isOpen) return null;

  const progressPercentage = (timeLeft / 60) * 100;
  const isPortrait = ratio === '9:16';

  const getBlurStyle = () => {
    const intensity = (blurIntensity / 100) * 64; // Max 64px blur
    switch (blurStyle) {
      case 'gaussian':
        return { backdropFilter: `blur(${intensity}px)`, backgroundColor: 'rgba(0,0,0,0.1)' };
      case 'frosted':
        return { backdropFilter: `blur(${intensity}px)`, backgroundColor: 'rgba(255,255,255,0.4)' };
      case 'pixelated':
        // Simulating pixelation with a rough mosaic backdrop-filter if supported, 
        // otherwise using a high intensity blur with a pattern
        return { backdropFilter: `blur(${intensity/2}px) contrast(150%)`, backgroundColor: 'rgba(255,255,255,0.1)', backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)', backgroundSize: '4px 4px' };
      case 'solid':
        return { backgroundColor: 'rgba(0,0,0,1)' };
      default:
        return { backdropFilter: `blur(${intensity}px)`, backgroundColor: 'rgba(0,0,0,0.1)' };
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md p-4 animate-fade-in-up">
      <div className="bg-black border border-gray-700 w-full max-w-3xl rounded-xl overflow-hidden shadow-2xl relative flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-gray-900 to-gray-800 p-4 flex justify-between items-center border-b border-gray-700 z-30">
           <div className="flex flex-col">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 uppercase">
                 <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                 PROCESSED PREVIEW ({lang})
              </h3>
              <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">
                 Mode: {ratio} | Filter: {blurStyle.toUpperCase()} ({blurIntensity}%)
              </div>
           </div>
           <button onClick={onClose} className="text-gray-400 hover:text-white transition p-2">
             <i className="fas fa-times text-xl"></i>
           </button>
        </div>
        
        {/* Video Stage */}
        <div ref={videoStageRef} className="relative flex-1 bg-black flex items-center justify-center overflow-hidden min-h-[400px]">
          
          <div 
            className={`relative transition-all duration-500 overflow-hidden shadow-2xl bg-black ${isPortrait ? 'w-[225px] h-[400px]' : 'w-full aspect-video'}`}
          >
              {/* Video Content */}
              <div className="absolute inset-0 z-10">
                {videoId ? (
                  <iframe 
                    width="100%" 
                    height="100%" 
                    src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&mute=${isMuted ? '1' : '0'}&rel=0&modestbranding=1&controls=0&start=30`}
                    title="Preview" 
                    frameBorder="0" 
                    className={`pointer-events-none w-full h-full ${isPortrait ? 'scale-[3] transform origin-center' : 'object-cover'}`}
                  />
                ) : videoUrl ? (
                  <video 
                    src={videoUrl}
                    className="w-full h-full object-cover"
                    autoPlay
                    controls={false}
                    muted={isMuted} 
                    playsInline
                    loop
                  />
                ) : null}
              </div>

              {/* Dynamic Privacy Regions */}
              <div className="absolute inset-0 z-20 pointer-events-none">
                 {blurRegions.map((box, i) => (
                    <div 
                      key={i}
                      className="absolute border border-white/10 shadow-2xl"
                      style={{ 
                        left: `${box.x}%`, 
                        top: `${box.y}%`, 
                        width: `${box.width}%`, 
                        height: `${box.height}%`,
                        ...getBlurStyle()
                      }}
                    />
                 ))}
              </div>

              {/* Subtitles Simulation based on Script */}
              <div className="absolute bottom-6 left-0 right-0 z-30 flex justify-center px-4 pointer-events-none">
                 <div className="bg-black/70 text-white text-[10px] md:text-xs px-4 py-2 rounded-lg border border-white/10 backdrop-blur-md animate-pulse text-center max-w-[90%] font-bold shadow-2xl">
                    <span className="flex items-center gap-2">
                       <i className="fas fa-closed-captioning text-red-500"></i>
                       {lang === 'Burmese' ? 'AI တည်းဖြတ်မှု စတင်နေပါပြီ...' : 'AI Processing...'}
                    </span>
                 </div>
              </div>
          </div>

          {/* Countdown & Status Badges */}
          <div className="absolute top-4 right-4 z-40 flex flex-col items-end gap-2">
              <div className="bg-red-600/90 backdrop-blur text-white text-[10px] font-bold px-3 py-1.5 rounded-full shadow-lg border border-white/20">
                 <i className="fas fa-bolt animate-pulse"></i> HD PREVIEW: {timeLeft}s
              </div>
              {audioLoaded && (
                <div className="bg-emerald-600/90 backdrop-blur text-white text-[10px] font-bold px-3 py-1.5 rounded-full shadow-lg border border-white/20 animate-bounce">
                  <i className="fas fa-microphone"></i> AI NARRATION ACTIVE
                </div>
              )}
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-gray-800 z-30">
            <div 
              className="h-full bg-gradient-to-r from-red-500 to-pink-500 shadow-[0_0_10px_rgba(239,68,68,0.5)] transition-all duration-1000 ease-linear"
              style={{ width: `${progressPercentage}%` }}
            ></div>
        </div>

        {/* Footer Info */}
        <div className="p-4 bg-gray-900 border-t border-gray-800 z-30 flex justify-between items-center text-[10px] text-gray-500 font-bold uppercase tracking-tight">
            <div className="flex gap-4">
               <span>Target: {lang}</span>
               <span>Regions: {blurRegions.length}</span>
               <span>Audio: {isMuted ? 'Muted' : 'Original'}</span>
            </div>
            <div className="text-red-500 animate-pulse">
               PRECISE NARRATION ENABLED
            </div>
        </div>
      </div>
    </div>
  );
};
