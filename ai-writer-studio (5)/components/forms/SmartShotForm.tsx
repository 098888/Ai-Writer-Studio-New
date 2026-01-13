
import React, { useState, useRef } from 'react';
import { InputGroup } from '../InputGroup';
import { Button } from '../Button';
// Fixed the missing type error by using the existing ProShotState from types.ts
import { ProShotState } from '../../types';

interface SmartShotFormProps {
  onSubmit: (data: ProShotState) => void;
  isLoading: boolean;
}

interface Box {
  x: number; // Percentage 0-100
  y: number; // Percentage 0-100
  width: number; // Percentage 0-100
  height: number; // Percentage 0-100
}

export const SmartShotForm: React.FC<SmartShotFormProps> = ({ onSubmit, isLoading }) => {
  const [inputType, setInputType] = useState<'youtube' | 'file'>('youtube');
  const [urlInput, setUrlInput] = useState('');
  const [videoId, setVideoId] = useState('');
  
  // File State
  const [file, setFile] = useState<File | null>(null);
  const [localVideoUrl, setLocalVideoUrl] = useState<string>('');
  const [base64Data, setBase64Data] = useState<string>('');

  const [isBlurMode, setIsBlurMode] = useState(false);
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [currentBox, setCurrentBox] = useState<Box | null>(null);
  const [cursorPos, setCursorPos] = useState<{x: number, y: number} | null>(null);
  
  const [lang, setLang] = useState('Burmese');
  const [voice, setVoice] = useState('Kore');
  const [ratio, setRatio] = useState('16:9');
  const [style, setStyle] = useState('Entertainment');
  const [isMuted, setIsMuted] = useState(true);

  const overlayRef = useRef<HTMLDivElement>(null);
  const isDrawing = useRef(false);
  const startPos = useRef({ x: 0, y: 0 }); // Pixels relative to overlay

  const fileToBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = (error) => reject(error);
  });

  const handleLoadYoutube = () => {
     const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
     const match = urlInput.trim().match(regExp);
     const id = (match && match[2].length === 11) ? match[2] : null;
     
     if (id) {
       setVideoId(id);
       setFile(null);
       setLocalVideoUrl('');
       setBoxes([]);
     } else {
       alert("Invalid YouTube URL");
     }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setVideoId('');
      if (localVideoUrl) URL.revokeObjectURL(localVideoUrl);
      setLocalVideoUrl(URL.createObjectURL(selectedFile));
      setBoxes([]);
      const b64 = await fileToBase64(selectedFile);
      setBase64Data(b64);
    }
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUrlInput(e.target.value);
    if (videoId) setVideoId('');
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!isBlurMode || !overlayRef.current) return;
    isDrawing.current = true;
    const rect = overlayRef.current.getBoundingClientRect();
    startPos.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    setCurrentBox({ x: startPos.current.x, y: startPos.current.y, width: 0, height: 0 });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!overlayRef.current) return;
    const rect = overlayRef.current.getBoundingClientRect();
    const currentX = e.clientX - rect.left;
    const currentY = e.clientY - rect.top;
    
    setCursorPos({ x: currentX, y: currentY });

    if (!isDrawing.current || !isBlurMode) return;

    // Drawing threshold
    const moveDist = Math.sqrt(Math.pow(currentX - startPos.current.x, 2) + Math.pow(currentY - startPos.current.y, 2));
    if (moveDist > 8) {
      const width = Math.abs(currentX - startPos.current.x);
      const height = Math.abs(currentY - startPos.current.y);
      const left = Math.min(currentX, startPos.current.x);
      const top = Math.min(currentY, startPos.current.y);
      setCurrentBox({ x: left, y: top, width, height });
    }
  };

  const handleMouseUp = () => {
    if (!isDrawing.current || !overlayRef.current) return;
    isDrawing.current = false;
    
    if (currentBox && (currentBox.width > 2 || currentBox.height > 2)) {
      const rect = overlayRef.current.getBoundingClientRect();
      const newBox: Box = {
        x: (currentBox.x / rect.width) * 100,
        y: (currentBox.y / rect.height) * 100,
        width: (currentBox.width / rect.width) * 100,
        height: (currentBox.height / rect.height) * 100,
      };
      setBoxes([...boxes, newBox]);
    }
    setCurrentBox(null);
  };

  const handleMouseLeave = () => {
    setCursorPos(null);
    if (isDrawing.current) {
      handleMouseUp();
    }
  };

  const removeBox = (index: number) => {
    setBoxes(boxes.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (inputType === 'youtube' && !videoId) {
      alert("Please load a valid YouTube video first.");
      return;
    }
    if (inputType === 'file' && !file) {
      alert("Please upload a video file first.");
      return;
    }

    onSubmit({
      inputType,
      url: inputType === 'youtube' ? `https://www.youtube.com/watch?v=${videoId}` : undefined,
      videoId: inputType === 'youtube' ? videoId : undefined,
      fileName: inputType === 'file' ? file?.name : undefined,
      videoUrl: inputType === 'file' ? localVideoUrl : undefined,
      videoData: inputType === 'file' ? base64Data : undefined,
      mimeType: inputType === 'file' ? file?.type : undefined,
      isBlurMode,
      blurRegions: boxes,
      lang,
      voice,
      ratio,
      style,
      isMuted,
      isProcessed: true,
      processLog: ''
    });
  };

  const inputClass = "w-full p-3 border-2 border-gray-200 rounded-lg bg-gray-50 focus:bg-white focus:border-red-500 transition-colors outline-none text-gray-700";

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="bg-red-50 border border-red-100 p-4 rounded-lg text-sm text-red-900 flex items-center justify-between">
          <span><i className="fas fa-magic mr-1"></i> SMART SHOT STUDIO (Cost: 10 Credits)</span>
          <div className="flex bg-white rounded-full p-1 border border-red-100 shadow-sm">
             <button 
               onClick={() => setInputType('youtube')} 
               className={`px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest transition-all ${inputType === 'youtube' ? 'bg-red-600 text-white shadow-md' : 'text-red-600 hover:bg-red-50'}`}
             >
               YOUTUBE
             </button>
             <button 
               onClick={() => setInputType('file')} 
               className={`px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest transition-all ${inputType === 'file' ? 'bg-red-600 text-white shadow-md' : 'text-red-600 hover:bg-red-50'}`}
             >
               LOCAL FILE
             </button>
          </div>
      </div>

      {inputType === 'youtube' ? (
        <InputGroup label="1. YouTube URL" themeColor="text-red-800">
          <div className="flex gap-2">
            <input 
              type="text" 
              value={urlInput}
              onChange={handleUrlChange}
              className={inputClass} 
              placeholder="Paste YouTube Link here..." 
            />
            <Button variant="red" onClick={handleLoadYoutube} disabled={!urlInput}>
              LOAD
            </Button>
          </div>
        </InputGroup>
      ) : (
        <InputGroup label="1. Upload Source Video" themeColor="text-red-800">
          <div className={`border-4 border-dashed rounded-3xl p-8 text-center relative transition-all group ${file ? 'border-red-400 bg-red-50' : 'border-slate-200 hover:bg-slate-50'}`}>
            <input type="file" accept="video/*" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-30" />
            {!file ? (
              <div className="space-y-3">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                    <i className="fas fa-cloud-upload-alt text-3xl text-slate-300 group-hover:text-red-500 transition-colors"></i>
                </div>
                <div className="font-bold text-slate-500 text-sm">Drop video to begin production</div>
              </div>
            ) : (
              <div className="font-black text-red-600 flex items-center justify-center gap-2 text-sm">
                <i className="fas fa-check-circle"></i> {file.name}
              </div>
            )}
          </div>
        </InputGroup>
      )}

      {(videoId || localVideoUrl) && (
        <div className="animate-fade-in-up">
          <div className="flex justify-between items-center mb-2 bg-gray-100 p-2 rounded-lg">
              <label className="text-xs font-bold uppercase tracking-wider text-red-800 flex items-center gap-2">
                <i className="fas fa-eye-slash"></i> Blur Sensitive Areas
                {boxes.length > 0 && <span className="bg-red-600 text-white px-2 py-0.5 rounded-full text-[10px]">{boxes.length} Active</span>}
              </label>
              
              <div className="flex gap-2">
                {boxes.length > 0 && (
                   <button 
                     onClick={() => setBoxes([])}
                     className="text-gray-500 hover:text-red-600 text-xs font-bold px-3 py-1.5 transition"
                   >
                     Clear All
                   </button>
                )}
                <button 
                  onClick={() => setIsBlurMode(!isBlurMode)}
                  className={`
                    flex items-center gap-2 px-4 py-1.5 rounded-lg font-bold text-xs transition-all duration-300
                    ${isBlurMode 
                      ? 'bg-red-600 text-white shadow-lg shadow-red-200 scale-105' 
                      : 'bg-white border-2 border-red-100 text-red-600 hover:border-red-500'}
                  `}
                >
                  {isBlurMode ? (
                    <><i className="fas fa-check-circle"></i> DONE DRAWING</>
                  ) : (
                    <><i className="fas fa-eraser"></i> START BLUR MODE</>
                  )}
                </button>
              </div>
          </div>

          <div 
            className={`relative w-full overflow-hidden border-4 transition-all duration-500 bg-black rounded-lg max-h-[60vh] mx-auto ${isBlurMode ? 'border-red-500 shadow-xl cursor-crosshair' : 'border-gray-800'}`}
            style={{ 
              aspectRatio: ratio === '16:9' ? '16/9' : '9/16',
              maxWidth: ratio === '16:9' ? '100%' : '300px'
            }}
          >
            {inputType === 'youtube' ? (
              <iframe 
                className={`absolute inset-0 h-full w-full pointer-events-none ${ratio === '9:16' ? 'scale-[2.5]' : ''}`}
                src={`https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&controls=0&mute=1&autoplay=1`}
                title="YouTube video player"
                frameBorder="0"
              />
            ) : (
              <video 
                src={localVideoUrl}
                className="w-full h-full object-contain"
                controls={!isBlurMode}
              />
            )}
            
            <div 
              ref={overlayRef}
              className={`absolute inset-0 z-20 ${isBlurMode ? 'bg-white/5' : 'bg-transparent'}`}
              style={{ pointerEvents: isBlurMode ? 'auto' : 'none' }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseLeave}
            >
              {isBlurMode && boxes.length === 0 && !currentBox && !isDrawing.current && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-center">
                  <div className="bg-black/70 text-white px-4 py-2 rounded-lg backdrop-blur-sm animate-pulse flex items-center gap-2">
                    <i className="fas fa-mouse-pointer"></i>
                    <span className="text-[10px]">Click & Drag to blur sensitive areas</span>
                  </div>
                </div>
              )}

              {isBlurMode && cursorPos && (
                 <div className="absolute w-6 h-6 border-2 border-white rounded-full -translate-x-1/2 -translate-y-1/2 flex items-center justify-center mix-blend-difference pointer-events-none" style={{ left: cursorPos.x, top: cursorPos.y }}>
                    <div className="w-1 h-1 bg-white rounded-full"></div>
                 </div>
              )}

              {boxes.map((box, i) => (
                <div 
                  key={i}
                  className="absolute border-2 border-red-500 bg-red-500/20 shadow-sm group pointer-events-auto"
                  style={{ left: `${box.x}%`, top: `${box.y}%`, width: `${box.width}%`, height: `${box.height}%` }}
                >
                  {isBlurMode && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); removeBox(i); }}
                      className="absolute -top-2 -right-2 w-5 h-5 bg-red-600 hover:bg-red-800 text-white rounded-full flex items-center justify-center text-xs shadow-md transition opacity-0 group-hover:opacity-100 cursor-pointer"
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  )}
                </div>
              ))}
              
              {currentBox && (
                <div 
                  className="absolute border-2 border-dashed border-white bg-white/20"
                  style={{ left: currentBox.x, top: currentBox.y, width: currentBox.width, height: currentBox.height }}
                />
              )}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputGroup label="Target Language" themeColor="text-red-800">
          <select value={lang} onChange={(e) => setLang(e.target.value)} className={inputClass}>
            <option value="Burmese">Myanmar (Burmese)</option>
            <option value="English">English</option>
            <option value="Thai">Thai</option>
          </select>
        </InputGroup>
        
        <InputGroup label="Voice Tone" themeColor="text-red-800">
          <select value={voice} onChange={(e) => setVoice(e.target.value)} className={inputClass}>
              <option value="Kore">Professional Storyteller (Deep)</option>
              <option value="Zephyr">Calm Narrator (Smooth)</option>
              <option value="Puck">Energetic Presenter (Fast)</option>
          </select>
        </InputGroup>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputGroup label="Script Style" themeColor="text-red-800">
          <select value={style} onChange={(e) => setStyle(e.target.value)} className={inputClass}>
            <option value="Entertainment">Entertainment</option>
            <option value="Documentary">Documentary</option>
            <option value="Action">Action</option>
            <option value="Mystery">Mystery</option>
            <option value="Educational">Educational</option>
          </select>
        </InputGroup>
        
        <InputGroup label="Audio Production" themeColor="text-red-800">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border-2 border-transparent">
            <div className="flex items-center gap-3">
              <i className={`fas ${isMuted ? 'fa-volume-mute text-red-500' : 'fa-volume-up text-green-500'}`}></i>
              <span className="text-xs font-bold text-gray-600">Mute Original Video</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                className="sr-only peer" 
                checked={isMuted}
                onChange={(e) => setIsMuted(e.target.checked)}
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
            </label>
          </div>
        </InputGroup>
      </div>

      <InputGroup label="Output Aspect Ratio" themeColor="text-red-800">
        <div className="flex gap-4">
            <button 
              type="button" 
              onClick={() => setRatio('16:9')} 
              className={`flex-1 group cursor-pointer border-2 rounded-xl p-4 transition-all duration-300 flex flex-col items-center gap-3 ${ratio === '16:9' ? 'border-red-500 bg-red-50 shadow-md' : 'border-gray-200 bg-white hover:bg-gray-50'}`}
            >
                <div className={`relative w-20 h-12 rounded-lg border-2 transition-all duration-300 flex items-center justify-center overflow-hidden ${ratio === '16:9' ? 'bg-red-100 border-red-500 ring-4 ring-red-100' : 'bg-gray-100 border-gray-300'}`}>
                    <i className={`fas fa-play-circle text-lg transition-colors ${ratio === '16:9' ? 'text-red-600' : 'text-gray-400'}`}></i>
                </div>
                <div className="text-center">
                  <div className={`text-[11px] font-bold uppercase tracking-tight ${ratio === '16:9' ? 'text-red-800' : 'text-gray-500'}`}>Landscape (16:9)</div>
                </div>
            </button>
            <button 
              type="button" 
              onClick={() => setRatio('9:16')} 
              className={`flex-1 group cursor-pointer border-2 rounded-xl p-4 transition-all duration-300 flex flex-col items-center gap-3 ${ratio === '9:16' ? 'border-red-500 bg-red-50 shadow-md' : 'border-gray-200 bg-white hover:bg-gray-50'}`}
            >
                <div className={`relative w-10 h-16 rounded-lg border-2 transition-all duration-300 flex items-center justify-center overflow-hidden ${ratio === '9:16' ? 'bg-red-100 border-red-500 ring-4 ring-red-100' : 'bg-gray-100 border-gray-300'}`}>
                    <i className={`fas fa-mobile-alt text-lg transition-colors ${ratio === '9:16' ? 'text-red-600' : 'text-gray-400'}`}></i>
                </div>
                <div className="text-center">
                  <div className={`text-[11px] font-bold uppercase tracking-tight ${ratio === '9:16' ? 'text-red-800' : 'text-gray-500'}`}>Portrait (9:16)</div>
                </div>
            </button>
        </div>
      </InputGroup>

      <Button 
        variant="red" 
        fullWidth 
        onClick={handleSubmit} 
        isLoading={isLoading}
        icon={<i className="fas fa-magic"></i>}
        className="mt-4 !py-5 shadow-xl"
      >
        PROCESS VIDEO (10 CREDITS)
      </Button>
    </div>
  );
};
