
import React, { useState, useRef, useEffect } from 'react';
import { InputGroup } from '../InputGroup';
import { Button } from '../Button';
import { ProShotState, BlurStyle } from '../../types';

interface Box {
  x: number; // Percentage 0-100
  y: number; // Percentage 0-100
  width: number; // Percentage 0-100
  height: number; // Percentage 0-100
}

interface ProShotFormProps {
  onSubmit: (data: ProShotState) => void;
  isLoading: boolean;
}

export const ProShotForm: React.FC<ProShotFormProps> = ({ onSubmit, isLoading }) => {
  const [inputType, setInputType] = useState<'youtube' | 'file'>('youtube');
  const [urlInput, setUrlInput] = useState('');
  const [videoId, setVideoId] = useState('');
  
  // File State
  const [file, setFile] = useState<File | null>(null);
  const [localVideoUrl, setLocalVideoUrl] = useState<string>('');
  const [base64Data, setBase64Data] = useState<string>('');
  const [isReadingFile, setIsReadingFile] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [isBlurMode, setIsBlurMode] = useState(false);
  const [boxes, setBoxes] = useState<Box[]>([]);
  
  // Undo/Redo State
  const [history, setHistory] = useState<Box[][]>([[]]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const [currentBox, setCurrentBox] = useState<Box | null>(null);
  const [cursorPos, setCursorPos] = useState<{x: number, y: number} | null>(null);
  
  const [lang, setLang] = useState('Burmese');
  const [voice, setVoice] = useState('Kore');
  const [ratio, setRatio] = useState('16:9');
  const [style, setStyle] = useState('Entertainment');
  const [isMuted, setIsMuted] = useState(true);

  // New Blur Customization State
  const [blurIntensity, setBlurIntensity] = useState(50);
  const [blurStyle, setBlurStyle] = useState<BlurStyle>('gaussian');

  const overlayRef = useRef<HTMLDivElement>(null);
  const isDrawing = useRef(false);
  const startPos = useRef({ x: 0, y: 0 }); 

  // Keyboard Shortcuts for Undo/Redo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isBlurMode) return;
      
      const isZ = e.key.toLowerCase() === 'z';
      const isY = e.key.toLowerCase() === 'y';
      const isCtrl = e.ctrlKey || e.metaKey;

      if (isCtrl && isZ) {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      } else if (isCtrl && isY) {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isBlurMode, history, historyIndex]);

  const fileToBase64 = (file: File, onProgress: (p: number) => void): Promise<string> => 
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onprogress = (event) => {
        if (event.lengthComputable) {
          const percent = Math.round((event.loaded / event.total) * 100);
          onProgress(percent);
        }
      };

      reader.onload = () => {
        onProgress(100);
        resolve((reader.result as string).split(',')[1]);
      };

      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });

  const handleLoadYoutube = () => {
     const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
     const match = urlInput.trim().match(regExp);
     const id = (match && match[2].length === 11) ? match[2] : null;
     
     if (id) {
       setVideoId(id);
       setFile(null);
       setLocalVideoUrl('');
       resetHistory();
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
      resetHistory();
      
      setIsReadingFile(true);
      setUploadProgress(0);
      
      try {
        const b64 = await fileToBase64(selectedFile, (p) => setUploadProgress(p));
        setBase64Data(b64);
      } catch (err) {
        console.error("File processing error:", err);
        alert("Failed to process video file.");
      } finally {
        setIsReadingFile(false);
      }
    }
  };

  const resetHistory = () => {
    setBoxes([]);
    setHistory([[]]);
    setHistoryIndex(0);
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUrlInput(e.target.value);
    if (videoId) setVideoId('');
  };

  const updateBoxesAndHistory = (newBoxes: Box[]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newBoxes);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setBoxes(newBoxes);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setBoxes(history[newIndex]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setBoxes(history[newIndex]);
    }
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
      updateBoxesAndHistory([...boxes, newBox]);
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
    updateBoxesAndHistory(boxes.filter((_, i) => i !== index));
  };

  const clearAllBoxes = () => {
    updateBoxesAndHistory([]);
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
    if (isReadingFile) {
      alert("Still processing the video file. Please wait.");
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
      blurIntensity,
      blurStyle,
      lang,
      voice,
      ratio,
      style,
      isMuted,
      isProcessed: true,
      processLog: ''
    });
  };

  const personas = [
    { id: 'Kore', name: 'Storyteller', desc: 'Professional & Deep', icon: 'fa-user-tie' },
    { id: 'Zephyr', name: 'Narrator', desc: 'Calm & Smooth', icon: 'fa-leaf' },
    { id: 'Puck', name: 'Presenter', desc: 'Energetic & Fast', icon: 'fa-bolt' },
    { id: 'Charon', name: 'Expert', desc: 'Authoritative & Clear', icon: 'fa-brain' },
    { id: 'Fenrir', name: 'Warrior', desc: 'Strong & Narrative', icon: 'fa-dragon' }
  ];

  const blurStyles: { id: BlurStyle; name: string; icon: string }[] = [
    { id: 'gaussian', name: 'Soft', icon: 'fa-droplet' },
    { id: 'frosted', name: 'Frost', icon: 'fa-snowflake' },
    { id: 'pixelated', name: 'Mosaic', icon: 'fa-th' },
    { id: 'solid', name: 'Solid', icon: 'fa-square' }
  ];

  const inputClass = "w-full p-4 bg-slate-50 border-2 border-transparent focus:border-violet-600 rounded-2xl font-bold transition-all outline-none text-sm";

  return (
    <div className="space-y-8 animate-fade-in-up pb-10">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-violet-800 to-indigo-900 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">
        <div className="relative z-10 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-black tracking-tighter flex items-center gap-3">
              <i className="fas fa-video animate-pulse"></i> PRO SHOT STUDIO
            </h1>
            <p className="text-violet-200 mt-1 font-bold uppercase tracking-widest text-[9px] opacity-80">
              Multimodal AI Narration & Privacy Control
            </p>
          </div>
          <div className="flex bg-white/10 rounded-full p-1 border border-white/20 backdrop-blur-sm shadow-xl">
             <button 
               onClick={() => setInputType('youtube')} 
               className={`px-6 py-2 rounded-full text-[10px] font-black tracking-widest transition-all ${inputType === 'youtube' ? 'bg-white text-violet-900 shadow-md' : 'text-white hover:bg-white/5'}`}
             >
               YOUTUBE
             </button>
             <button 
               onClick={() => setInputType('file')} 
               className={`px-6 py-2 rounded-full text-[10px] font-black tracking-widest transition-all ${inputType === 'file' ? 'bg-white text-violet-900 shadow-md' : 'text-white hover:bg-white/5'}`}
             >
               LOCAL FILE
             </button>
          </div>
        </div>
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Source Input Section */}
          <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100">
            {inputType === 'youtube' ? (
              <InputGroup label="1. YouTube URL" themeColor="text-violet-900">
                <div className="flex gap-3">
                  <input 
                    type="text" 
                    value={urlInput}
                    onChange={handleUrlChange}
                    className={inputClass} 
                    placeholder="Paste YouTube Link here..." 
                  />
                  <Button variant="indigo" className="bg-violet-600" onClick={handleLoadYoutube} disabled={!urlInput}>
                    LOAD
                  </Button>
                </div>
              </InputGroup>
            ) : (
              <InputGroup label="1. Upload Source Video" themeColor="text-violet-900">
                <div className={`border-4 border-dashed rounded-3xl p-10 text-center relative transition-all group ${file ? 'border-violet-400 bg-violet-50' : 'border-slate-200 hover:bg-slate-50'}`}>
                  <input type="file" accept="video/*" onChange={handleFileChange} disabled={isReadingFile} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-30 disabled:cursor-wait" />
                  
                  {isReadingFile ? (
                    <div className="space-y-4 py-4 animate-fade-in">
                        <div className="flex items-center justify-center gap-3">
                            <i className="fas fa-circle-notch fa-spin text-2xl text-violet-600"></i>
                            <span className="font-black text-violet-900 text-sm uppercase tracking-widest">Optimizing for AI...</span>
                        </div>
                        <div className="w-full max-w-xs mx-auto h-3 bg-slate-200 rounded-full overflow-hidden border border-slate-100 p-0.5">
                            <div 
                                className="h-full bg-violet-600 rounded-full transition-all duration-300"
                                style={{ width: `${uploadProgress}%` }}
                            ></div>
                        </div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase">{uploadProgress}% Complete</div>
                    </div>
                  ) : !file ? (
                    <div className="space-y-3">
                      <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                          <i className="fas fa-cloud-upload-alt text-3xl text-slate-300 group-hover:text-violet-500 transition-colors"></i>
                      </div>
                      <div className="font-bold text-slate-500 text-sm">Drop video to begin production</div>
                    </div>
                  ) : (
                    <div className="font-black text-violet-600 flex items-center justify-center gap-2 text-sm">
                      <i className="fas fa-check-circle"></i> {file.name}
                    </div>
                  )}
                </div>
              </InputGroup>
            )}
          </div>

          {/* Monitor Canvas */}
          {(videoId || localVideoUrl) && !isReadingFile && (
            <div className="animate-fade-in-up space-y-4">
              <div className="flex justify-between items-center px-4 bg-white/50 p-3 rounded-2xl border border-slate-100">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Production Monitor</span>
                    <span className="text-xs font-bold text-violet-800">
                      {isBlurMode ? "Select privacy zones" : "Visual Analysis Active"}
                    </span>
                  </div>
                  
                  <div className="flex gap-2 items-center">
                    {/* Undo/Redo Controls Cluster */}
                    <div className="flex items-center bg-white rounded-full p-1 border border-slate-200 shadow-sm transition-all overflow-hidden mr-2">
                        <button 
                            onClick={handleUndo} 
                            disabled={historyIndex === 0}
                            title="Undo (Ctrl+Z)"
                            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${historyIndex === 0 ? 'text-slate-200 cursor-not-allowed' : 'text-slate-600 hover:bg-slate-100 hover:text-violet-600 active:scale-90'}`}
                        >
                            <i className="fas fa-undo text-xs"></i>
                        </button>
                        <div className="w-[1px] h-4 bg-slate-200 mx-1"></div>
                        <button 
                            onClick={handleRedo} 
                            disabled={historyIndex >= history.length - 1}
                            title="Redo (Ctrl+Y)"
                            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${historyIndex >= history.length - 1 ? 'text-slate-200 cursor-not-allowed' : 'text-slate-600 hover:bg-slate-100 hover:text-violet-600 active:scale-90'}`}
                        >
                            <i className="fas fa-redo text-xs"></i>
                        </button>
                    </div>
                    
                    {boxes.length > 0 && (
                       <button onClick={clearAllBoxes} className="text-slate-400 hover:text-red-600 text-[10px] font-black px-3 py-1.5 transition uppercase tracking-tighter">
                         Clear {boxes.length} Zones
                       </button>
                    )}
                    <button 
                      onClick={() => setIsBlurMode(!isBlurMode)}
                      className={`
                        flex items-center gap-2 px-6 py-2 rounded-full font-black text-[10px] transition-all duration-300
                        ${isBlurMode 
                          ? 'bg-red-500 text-white shadow-lg shadow-red-200 scale-105' 
                          : 'bg-white border-2 border-slate-100 text-slate-600 hover:border-violet-500 hover:text-violet-600'}
                      `}
                    >
                      {isBlurMode ? <><i className="fas fa-lock"></i> LOCK ZONES</> : <><i className="fas fa-eraser"></i> MANUAL BLUR</>}
                    </button>
                  </div>
              </div>

              <div 
                className={`relative bg-black rounded-[2.5rem] overflow-hidden shadow-2xl border-[6px] transition-all duration-500 ${isBlurMode ? 'border-violet-500 ring-8 ring-violet-500/10 cursor-crosshair' : 'border-white'}`}
                style={{ 
                  aspectRatio: ratio === '16:9' ? '16/9' : '9/16',
                  maxWidth: ratio === '16:9' ? '100%' : '300px',
                  margin: '0 auto'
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
                  className={`absolute inset-0 z-20 ${isBlurMode ? 'bg-black/10' : 'bg-transparent'}`}
                  style={{ pointerEvents: isBlurMode ? 'auto' : 'none' }}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseLeave}
                >
                  {isBlurMode && cursorPos && (
                     <div className="absolute w-8 h-8 border-2 border-white rounded-full -translate-x-1/2 -translate-y-1/2 flex items-center justify-center mix-blend-difference pointer-events-none" style={{ left: cursorPos.x, top: cursorPos.y }}>
                        <div className="w-1 h-1 bg-white rounded-full"></div>
                     </div>
                  )}

                  {boxes.map((box, i) => (
                    <div 
                      key={i}
                      className="absolute border-2 border-violet-500 bg-violet-600/30 backdrop-blur-2xl shadow-xl group pointer-events-auto"
                      style={{ left: `${box.x}%`, top: `${box.y}%`, width: `${box.width}%`, height: `${box.height}%` }}
                    >
                      {isBlurMode && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); removeBox(i); }}
                          className="absolute -top-3 -right-3 w-6 h-6 bg-red-600 text-white rounded-full flex items-center justify-center text-[10px] shadow-lg transition opacity-0 group-hover:opacity-100"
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
        </div>

        {/* Configuration Panel */}
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 space-y-6 shadow-sm">
            <h3 className="text-xs font-black uppercase text-slate-400 tracking-[0.3em] pb-2 border-b">Production Config</h3>
            
            <InputGroup label="Target Language">
              <select value={lang} onChange={(e) => setLang(e.target.value)} className={inputClass}>
                <option value="Burmese">မြန်မာ (Burmese)</option>
                <option value="English">English</option>
                <option value="Thai">Thai</option>
              </select>
            </InputGroup>
            
            <InputGroup label="AI Voice Persona">
              <div className="space-y-3">
                {personas.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setVoice(p.id)}
                    className={`
                      w-full flex items-center gap-4 p-3 rounded-2xl border-2 transition-all duration-300 text-left
                      ${voice === p.id 
                        ? 'border-violet-600 bg-violet-50 ring-2 ring-violet-100' 
                        : 'border-slate-100 hover:border-violet-200 hover:bg-slate-50'}
                    `}
                  >
                    <div className={`
                      w-10 h-10 rounded-xl flex items-center justify-center transition-colors
                      ${voice === p.id ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-400'}
                    `}>
                      <i className={`fas ${p.icon}`}></i>
                    </div>
                    <div className="flex-1">
                      <div className={`text-[11px] font-black uppercase tracking-tight ${voice === p.id ? 'text-violet-900' : 'text-slate-600'}`}>
                        {p.name}
                      </div>
                      <div className={`text-[9px] font-bold ${voice === p.id ? 'text-violet-400' : 'text-slate-400'}`}>
                        {p.desc}
                      </div>
                    </div>
                    {voice === p.id && (
                      <i className="fas fa-check-circle text-violet-600 text-xs"></i>
                    )}
                  </button>
                ))}
              </div>
            </InputGroup>

            <InputGroup label="Narration Style">
              <select value={style} onChange={(e) => setStyle(e.target.value)} className={inputClass}>
                <option value="Entertainment">Entertainment</option>
                <option value="Documentary">Documentary</option>
                <option value="Action">Action</option>
                <option value="Mystery">Mystery</option>
                <option value="Educational">Educational</option>
              </select>
            </InputGroup>

            {/* Privacy Filters Intensity & Style */}
            <div className="pt-4 border-t border-slate-100">
               <h3 className="text-xs font-black uppercase text-slate-400 tracking-[0.3em] mb-4">Privacy Filter Engine</h3>
               
               <InputGroup label={`Intensity: ${blurIntensity}%`}>
                  <div className="px-2">
                    <input 
                      type="range" 
                      min="10" 
                      max="100" 
                      step="5"
                      value={blurIntensity}
                      onChange={(e) => setBlurIntensity(parseInt(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-violet-600"
                    />
                    <div className="flex justify-between mt-2">
                       <span className="text-[9px] font-bold text-slate-400">SOFT</span>
                       <span className="text-[9px] font-bold text-slate-400">ULTRA</span>
                    </div>
                  </div>
               </InputGroup>

               <InputGroup label="Filter Style">
                  <div className="grid grid-cols-2 gap-2">
                     {blurStyles.map(s => (
                       <button
                         key={s.id}
                         onClick={() => setBlurStyle(s.id)}
                         className={`
                           flex items-center gap-2 p-3 rounded-xl border-2 transition-all text-xs font-bold
                           ${blurStyle === s.id ? 'bg-violet-600 border-violet-600 text-white shadow-lg' : 'bg-slate-50 border-transparent text-slate-600 hover:bg-slate-100'}
                         `}
                       >
                         <i className={`fas ${s.icon} ${blurStyle === s.id ? 'text-white' : 'text-violet-400'}`}></i>
                         {s.name}
                       </button>
                     ))}
                  </div>
               </InputGroup>
            </div>

            <InputGroup label="Export Ratio">
              <div className="flex gap-4">
                  <button 
                    type="button" 
                    onClick={() => setRatio('16:9')} 
                    className={`flex-1 group cursor-pointer border-2 rounded-2xl p-4 transition-all duration-300 flex flex-col items-center gap-3 ${ratio === '16:9' ? 'border-violet-600 bg-violet-50 shadow-md' : 'border-slate-100 bg-slate-50 hover:bg-slate-100'}`}
                  >
                      <div className={`relative w-20 h-12 rounded-lg border-2 transition-all duration-300 flex items-center justify-center overflow-hidden ${ratio === '16:9' ? 'bg-violet-100 border-violet-500 ring-4 ring-violet-100' : 'bg-slate-200 border-slate-300'}`}>
                          <i className={`fas fa-play-circle text-lg transition-colors ${ratio === '16:9' ? 'text-violet-600' : 'text-slate-400'}`}></i>
                          {ratio === '16:9' && <i className="fas fa-check-circle absolute top-1 right-1 text-[10px] text-violet-600"></i>}
                      </div>
                      <div className="text-center">
                        <div className={`text-[10px] font-black uppercase tracking-tight ${ratio === '16:9' ? 'text-violet-800' : 'text-slate-400'}`}>Landscape (16:9)</div>
                      </div>
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setRatio('9:16')} 
                    className={`flex-1 group cursor-pointer border-2 rounded-2xl p-4 transition-all duration-300 flex flex-col items-center gap-3 ${ratio === '9:16' ? 'border-violet-600 bg-violet-50 shadow-md' : 'border-slate-100 bg-slate-50 hover:bg-slate-100'}`}
                  >
                      <div className={`relative w-10 h-16 rounded-lg border-2 transition-all duration-300 flex items-center justify-center overflow-hidden ${ratio === '9:16' ? 'bg-violet-100 border-violet-500 ring-4 ring-violet-100' : 'bg-slate-200 border-slate-300'}`}>
                          <i className={`fas fa-mobile-alt text-lg transition-colors ${ratio === '9:16' ? 'text-violet-600' : 'text-slate-400'}`}></i>
                          {ratio === '9:16' && <i className="fas fa-check-circle absolute top-1 right-1 text-[10px] text-violet-600"></i>}
                      </div>
                      <div className="text-center">
                        <div className={`text-[10px] font-black uppercase tracking-tight ${ratio === '9:16' ? 'text-violet-800' : 'text-slate-400'}`}>Portrait (9:16)</div>
                      </div>
                  </button>
              </div>
            </InputGroup>

            {/* Production Options Section with the requested Mute Toggle */}
            <div className="pt-4 mt-2 border-t border-slate-100">
               <h3 className="text-[10px] font-black uppercase text-violet-400 tracking-[0.2em] mb-4">Production Options</h3>
               <div className="flex items-center justify-between p-4 bg-violet-50/50 rounded-2xl border-2 border-violet-100 transition-all hover:bg-violet-50">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-3">
                      <i className={`fas ${isMuted ? 'fa-volume-mute text-violet-600' : 'fa-volume-up text-violet-400'}`}></i>
                      <span className="text-[11px] font-black text-violet-900 uppercase">Mute Original Audio</span>
                    </div>
                    <span className="text-[9px] font-bold text-violet-400 mt-1">Recommended for clear AI narration</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={isMuted}
                      onChange={(e) => setIsMuted(e.target.checked)}
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600"></div>
                  </label>
               </div>
            </div>
          </div>

          <Button 
            variant="indigo" 
            fullWidth 
            onClick={handleSubmit} 
            isLoading={isLoading || isReadingFile}
            icon={<i className="fas fa-magic text-xl"></i>}
            className="mt-4 !py-5 shadow-2xl !bg-violet-600 !rounded-[2rem]"
          >
            {isReadingFile ? "PREPARING VIDEO..." : "START PRODUCTION (10 CREDITS)"}
          </Button>
          
          <div className="flex items-center justify-center gap-4 py-4 opacity-30">
             <i className="fab fa-youtube text-2xl"></i>
             <i className="fas fa-file-video text-2xl"></i>
             <i className="fas fa-shield-alt text-2xl"></i>
          </div>
        </div>
      </div>
    </div>
  );
};
