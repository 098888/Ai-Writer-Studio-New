
import React, { useState } from 'react';
import { Button } from './Button';
import { VideoPackData } from '../types';

interface ResultDisplayProps {
  content: string;
  type: 'recap' | 'story' | 'idea' | 'editor' | 'smartshot';
  videoPackData: VideoPackData | null;
  onGenerateVideoPack: () => void;
  onReset: () => void;
  isLoadingPack: boolean;
  onSmartShotPreview: () => void;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ 
  content, 
  type, 
  videoPackData, 
  onGenerateVideoPack, 
  onReset,
  isLoadingPack,
  onSmartShotPreview
}) => {
  const [copied, setCopied] = useState(false);
  
  // Thumbnail Studio State
  const [thumbnailImage, setThumbnailImage] = useState<string | null>(null);
  const [thumbnailText, setThumbnailText] = useState<string>('');

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadFeedback = () => {
    alert("Downloading processed video... (Simulation)");
  };
  
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      setThumbnailImage(url);
    }
  };

  const icons = {
    recap: 'fas fa-film text-indigo-600',
    story: 'fas fa-feather-alt text-pink-600',
    idea: 'fas fa-lightbulb text-amber-700',
    editor: 'fas fa-edit text-emerald-600',
    smartshot: 'fas fa-magic text-red-600'
  };

  return (
    <div className="space-y-4 animate-fade-in-up pb-10">
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        <div className="bg-gray-100 p-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <i className={icons[type]}></i>
            Result
          </h3>
          <div className="flex gap-2 items-center">
            {copied && <span className="text-green-600 text-xs font-bold animate-pulse">Copied!</span>}
            <button 
              onClick={handleCopy}
              className="bg-white hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-md text-xs font-bold border border-gray-300 transition flex items-center gap-1"
            >
              <i className="fas fa-copy"></i> Copy
            </button>
          </div>
        </div>
        
        <div className="p-4">
          <textarea 
            className="w-full h-96 bg-white p-2 rounded-lg text-gray-800 leading-relaxed text-sm focus:outline-none resize-none font-medium custom-scrollbar" 
            readOnly 
            value={content}
          />
          
          {type === 'smartshot' && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button 
                onClick={onSmartShotPreview} 
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition shadow-lg shadow-red-200 transform hover:-translate-y-0.5"
              >
                  <i className="fas fa-play-circle text-xl"></i> 
                  <span>1 Min Preview</span>
              </button>
              <button 
                onClick={handleDownloadFeedback} 
                className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-xl transition shadow-lg shadow-green-200 flex items-center justify-center gap-2 transform hover:-translate-y-0.5"
              >
                  <i className="fas fa-download text-xl"></i> 
                  <span>Download Video</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {type === 'recap' && !videoPackData && (
        <div className="bg-indigo-50 border border-indigo-100 p-5 rounded-xl animate-fade-in-up">
           <h3 className="font-bold text-indigo-900 mb-2 flex items-center gap-2">
              <i className="fas fa-magic text-indigo-500"></i> What's Next?
           </h3>
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button variant="indigo" onClick={onGenerateVideoPack} isLoading={isLoadingPack} icon={<i className="fas fa-wand-magic-sparkles"></i>}>
                Generate Video Pack
              </Button>
              <Button variant="gray" onClick={onReset} icon={<i className="fas fa-redo"></i>}>
                Start New
              </Button>
           </div>
        </div>
      )}

      {videoPackData && (
         <div className="bg-white p-6 rounded-xl shadow border border-gray-200 animate-fade-in-up space-y-4">
           <div className="border-b pb-2 mb-2 flex justify-between">
              <h3 className="font-bold text-gray-800">Video Pack Assets</h3>
              <Button variant="gray" className="py-1 px-3 text-xs" onClick={onReset}>Start New</Button>
           </div>
           
           <div className="bg-gray-50 p-4 rounded border">
              <h4 className="font-bold mb-2 text-indigo-600">Titles</h4>
              <ul className="list-disc pl-5 text-sm space-y-1">
                {videoPackData.titles.map((t, i) => <li key={i}>{t}</li>)}
              </ul>
           </div>
           
           <div className="bg-gray-50 p-4 rounded border">
              <h4 className="font-bold mb-2 text-indigo-600">Description</h4>
              <p className="text-sm text-gray-600 whitespace-pre-wrap">{videoPackData.description}</p>
           </div>
           
           <div className="grid gap-2 sm:grid-cols-2">
             {videoPackData.thumbnails.map((t, i) => (
                <div key={i} className="bg-gray-800 text-white p-3 rounded text-sm">
                   <div className="text-yellow-400 font-bold mb-1">Thumbnail Idea {i+1}</div>
                   <div className="font-semibold mb-1">"{t.text}"</div>
                   <div className="text-xs text-gray-400 mt-1 italic">{t.visual}</div>
                </div>
             ))}
           </div>

           <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 mt-4">
              <div className="flex items-center gap-2 mb-4">
                 <div className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center">
                    <i className="fas fa-image"></i>
                 </div>
                 <h4 className="font-bold text-gray-800">Thumbnail Studio</h4>
                 <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold">NEW</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                      <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase mb-2">1. Upload Background</label>
                          <label className="flex items-center justify-center w-full h-32 px-4 transition bg-white border-2 border-gray-300 border-dashed rounded-lg appearance-none cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 group">
                              <div className="flex flex-col items-center space-y-2">
                                  <i className="fas fa-cloud-upload-alt text-gray-400 text-2xl group-hover:text-indigo-500 transition-colors"></i>
                                  <span className="font-medium text-gray-600 text-xs group-hover:text-indigo-600">Drop image or Click</span>
                              </div>
                              <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                          </label>
                      </div>

                      <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase mb-2">2. Click Text to Overlay</label>
                          <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto custom-scrollbar p-1">
                              {videoPackData.titles.slice(0, 3).map((t, i) => (
                                  <button 
                                    key={`title-${i}`}
                                    onClick={() => setThumbnailText(t)}
                                    className="text-xs bg-white border border-gray-200 px-2 py-1.5 rounded hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 transition text-left truncate max-w-full shadow-sm"
                                  >
                                      <i className="fas fa-heading mr-1 text-gray-400"></i> {t}
                                  </button>
                              ))}
                               {videoPackData.thumbnails.map((t, i) => (
                                  <button 
                                    key={`thumb-${i}`}
                                    onClick={() => setThumbnailText(t.text)}
                                    className="text-xs bg-white border border-gray-200 px-2 py-1.5 rounded hover:bg-pink-50 hover:border-pink-300 hover:text-pink-700 transition text-left truncate max-w-full shadow-sm"
                                  >
                                      <i className="fas fa-quote-left mr-1 text-gray-400"></i> {t.text}
                                  </button>
                              ))}
                          </div>
                      </div>
                  </div>

                  <div className="space-y-2">
                      <label className="block text-xs font-bold text-gray-500 uppercase">Live Preview</label>
                      <div className="relative w-full aspect-video bg-gray-900 rounded-lg overflow-hidden flex items-center justify-center border-2 border-gray-800 shadow-inner group">
                          {thumbnailImage ? (
                              <img src={thumbnailImage} alt="Thumbnail Background" className="w-full h-full object-cover transition duration-300" />
                          ) : (
                              <div className="text-gray-600 text-sm flex flex-col items-center gap-2">
                                <i className="fas fa-image text-3xl opacity-20"></i>
                                <span>Upload an image to preview</span>
                              </div>
                          )}
                          
                          {thumbnailImage && (
                              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/20 opacity-80"></div>
                          )}

                          {thumbnailText && (
                              <div className="absolute bottom-6 left-6 right-6 select-none">
                                  <h2 className="text-white text-xl md:text-2xl lg:text-3xl font-extrabold leading-tight drop-shadow-xl" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}>
                                      {thumbnailText}
                                  </h2>
                              </div>
                          )}
                          
                          {thumbnailImage && (
                            <div className="absolute bottom-2 right-2 bg-black/80 text-white text-[10px] font-bold px-1 rounded">
                              12:45
                            </div>
                          )}
                      </div>
                      
                      {thumbnailImage && (
                         <button 
                           onClick={() => alert("Thumbnail download started! (Simulation)")}
                           className="w-full py-2 bg-indigo-600 text-white rounded-lg font-bold text-sm hover:bg-indigo-700 transition shadow-lg hover:shadow-xl transform active:scale-95"
                         >
                             <i className="fas fa-download mr-1"></i> Download Thumbnail
                         </button>
                      )}
                  </div>
              </div>
          </div>

         </div>
      )}

      {type !== 'recap' && type !== 'smartshot' && (
        <Button variant="gray" fullWidth onClick={onReset} icon={<i className="fas fa-redo"></i>}>
           Generate New Content
        </Button>
      )}

      {type === 'smartshot' && (
         <Button variant="gray" fullWidth onClick={onReset} icon={<i className="fas fa-redo"></i>}>
           Process Another Video
        </Button>
      )}
    </div>
  );
};
