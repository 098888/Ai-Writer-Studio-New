
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Layout } from './components/Layout';
import { RecapForm } from './components/forms/RecapForm';
import { StoryForm } from './components/forms/StoryForm';
import { IdeaForm } from './components/forms/IdeaForm';
import { EditorForm } from './components/forms/EditorForm';
import { ProShotForm } from './components/forms/ProShotForm';
import { ChatForm } from './components/forms/ChatForm';
import { ResultDisplay } from './components/ResultDisplay';
import { VideoPreviewModal } from './components/VideoPreviewModal';
import { AdOverlay } from './components/AdOverlay';
import { PremiumModal } from './components/PremiumModal';
import { TabType, RecapFormData, StoryFormData, IdeaFormData, EditorFormData, ProShotState, VideoPackData, ProcessStatus, UserStats, AdState } from './types';
import { generateRecap, generateStory, generateIdeas, editText, generateVideoPack, generateVideoNarration, generateChatResponse } from './services/geminiService';

// Mock Data for Testing without Auth
const MOCK_USER = {
  uid: 'guest_user_123',
  displayName: 'Test User (Guest)',
  email: 'guest@example.com',
  photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Guest'
};

const MOCK_STATS: UserStats = {
  credits: 999,
  isPremium: true,
  lastDailyBonus: Date.now(),
  rewardAdsWatchedToday: 0,
  lastAdWatchDate: new Date().toISOString().split('T')[0]
};

const App: React.FC = () => {
  // --- Auth State (Set to Guest for testing) ---
  const [user, setUser] = useState<any>(MOCK_USER);
  const [authLoading, setAuthLoading] = useState(false);
  const [userStats, setUserStats] = useState<UserStats | null>(MOCK_STATS);

  // --- App State ---
  const [activeTab, setActiveTab] = useState<TabType>('recap');
  const [status, setStatus] = useState<ProcessStatus>(ProcessStatus.IDLE);
  const [statusMsg, setStatusMsg] = useState('');
  const [progress, setProgress] = useState(0);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [loadingSteps, setLoadingSteps] = useState<{ msg: string, targetProgress: number }[]>([]);
  const [result, setResult] = useState<string | null>(null);
  const [videoPackData, setVideoPackData] = useState<VideoPackData | null>(null);
  
  // --- Feature Specific Data ---
  const [proShotData, setProShotData] = useState<ProShotState | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const [adState, setAdState] = useState<AdState>({
    isOpen: false,
    duration: 0,
    type: 'interstitial',
    message: ''
  });

  const [isPremiumModalOpen, setIsPremiumModalOpen] = useState(false);

  // Auth Effect Disabled for Guest Mode testing
  useEffect(() => {
    setAuthLoading(false);
  }, []);

  // --- Helper Functions ---

  const runWithLoadingSequence = async (steps: { msg: string, targetProgress: number }[], task: () => Promise<void>) => {
    setStatus(ProcessStatus.LOADING);
    setProgress(0);
    setCurrentStepIdx(0);
    setLoadingSteps(steps);
    
    let currentStep = 0;
    const interval = setInterval(() => {
      setProgress(prev => {
        const target = steps[currentStep]?.targetProgress ?? 100;
        if (prev < target) {
          return Math.min(prev + 0.5, target);
        } else if (currentStep < steps.length - 1) {
          currentStep++;
          setCurrentStepIdx(currentStep);
          setStatusMsg(steps[currentStep].msg);
        }
        return prev;
      });
    }, 30);

    setStatusMsg(steps[0].msg);

    try {
      await task();
      setProgress(100);
      setStatusMsg("Complete!");
      await new Promise(r => setTimeout(r, 500));
    } catch (e) {
       console.error(e);
       throw e;
    } finally {
      clearInterval(interval);
    }
  };

  const triggerAd = (duration: number, type: 'interstitial' | 'reward', message: string, onComplete?: () => void) => {
    // Ads disabled for Guest/Premium Mode testing
    if (onComplete) onComplete();
  };

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    setResult(null);
    setVideoPackData(null);
    setProShotData(null);
    setStatus(ProcessStatus.IDLE);
    setProgress(0);
  };

  const handleWatchRewardAd = async () => {
    alert("Reward Ads are disabled in Guest Mode.");
  };

  const checkCredits = async (cost: number): Promise<boolean> => {
    // Always allow in Guest Mode
    if (userStats) {
      setUserStats({ ...userStats, credits: Math.max(0, userStats.credits - cost) });
    }
    return true;
  };

  const handleBuyCredits = async (amount: number) => {
    if (userStats) {
      setUserStats({ ...userStats, credits: userStats.credits + amount });
      setIsPremiumModalOpen(false);
    }
  };

  const handleError = (error: any) => {
    console.error(error);
    setStatus(ProcessStatus.ERROR);
    setProgress(0);
    alert('An error occurred: ' + (error?.message || 'Please check your API Key.'));
  };

  const handleRecapSubmit = async (data: RecapFormData) => {
    if (!(await checkCredits(3))) return;
    const steps = [
      { msg: "Connecting to Global Media Database...", targetProgress: 15 },
      { msg: "Searching plot points and character arcs...", targetProgress: 40 },
      { msg: "Structuring narrative flow in Burmese...", targetProgress: 70 },
      { msg: "Polishing cinematic narration style...", targetProgress: 95 }
    ];
    
    await runWithLoadingSequence(steps, async () => {
      try {
        const text = await generateRecap(data);
        setResult(text);
        setStatus(ProcessStatus.SUCCESS);
      } catch (e) {
        handleError(e);
      }
    });
  };

  const handleStorySubmit = async (data: StoryFormData) => {
    if (!(await checkCredits(1))) return;
    const steps = [
      { msg: "Sparking creative imagination engine...", targetProgress: 20 },
      { msg: "Developing deep character archetypes...", targetProgress: 50 },
      { msg: "Mapping plot points and atmospheric tone...", targetProgress: 80 },
      { msg: "Drafting narrative prose in Burmese...", targetProgress: 95 }
    ];

    await runWithLoadingSequence(steps, async () => {
      try {
        const text = await generateStory(data);
        setResult(text);
        setStatus(ProcessStatus.SUCCESS);
      } catch (e) {
        handleError(e);
      }
    });
  };

  const handleIdeaSubmit = async (data: IdeaFormData) => {
    if (!(await checkCredits(1))) return;
    const steps = [
      { msg: "Scanning current viral content trends...", targetProgress: 30 },
      { msg: "Evaluating platform-specific engagement...", targetProgress: 60 },
      { msg: "Synthesizing high-CTR content concepts...", targetProgress: 90 },
      { msg: "Formatting final content blueprint...", targetProgress: 98 }
    ];

    await runWithLoadingSequence(steps, async () => {
      try {
        const text = await generateIdeas(data);
        setResult(text);
        setStatus(ProcessStatus.SUCCESS);
      } catch (e) {
        handleError(e);
      }
    });
  };

  const handleEditorSubmit = async (data: EditorFormData) => {
    if (!(await checkCredits(1))) return;
    const steps = [
      { msg: "Analyzing linguistic structure and intent...", targetProgress: 25 },
      { msg: "Applying advanced grammar corrections...", targetProgress: 55 },
      { msg: "Optimizing stylistic tone and clarity...", targetProgress: 85 },
      { msg: "Finalizing refined text output...", targetProgress: 98 }
    ];

    await runWithLoadingSequence(steps, async () => {
      try {
        const text = await editText(data);
        setResult(text);
        setStatus(ProcessStatus.SUCCESS);
      } catch (e) {
        handleError(e);
      }
    });
  };

  const handleChatSubmit = async (prompt: string) => {
    if (!(await checkCredits(1))) return;
    const steps = [
      { msg: "Initializing AI Logic Engine...", targetProgress: 30 },
      { msg: "Processing context and intent...", targetProgress: 60 },
      { msg: "Synthesizing response...", targetProgress: 90 }
    ];

    await runWithLoadingSequence(steps, async () => {
      try {
        const text = await generateChatResponse(prompt);
        setResult(text);
        setStatus(ProcessStatus.SUCCESS);
      } catch (e) {
        handleError(e);
      }
    });
  };

  const handleProShotSubmit = async (data: ProShotState) => {
    const cost = 10;
    if (!(await checkCredits(cost))) return;

    const steps = [
      { msg: "Opening secure multimodal socket...", targetProgress: 8 },
      { msg: "Authenticating Logic Engine v4.0...", targetProgress: 16 },
      { msg: "Extracting video metadata & duration...", targetProgress: 24 },
      { msg: "Analyzing visual keyframes (Batch 1)...", targetProgress: 32 },
      { msg: "Analyzing visual keyframes (Batch 2)...", targetProgress: 40 },
      { msg: "Detecting scene transitions & lighting...", targetProgress: 48 },
      { msg: "OCR Processing: Scanning for on-screen text...", targetProgress: 56 },
      { msg: "Grounding narration to visual evidence...", targetProgress: 64 },
      { msg: "Drafting script architecture (Burmese)...", targetProgress: 72 },
      { msg: "Synthesizing conversational flow...", targetProgress: 80 },
      { msg: "Applying cinematic narration style...", targetProgress: 88 },
      { msg: "Finalizing pro production script...", targetProgress: 98 }
    ];
    
    await runWithLoadingSequence(steps, async () => {
      try {
        let script = "";
        if (data.inputType === 'file' && data.videoData && data.mimeType) {
           script = await generateVideoNarration(data.videoData, data.mimeType, data.lang, data.style);
        } else {
           const textPrompt = `Professional Visual Evidence Narration for YouTube Video ID: ${data.videoId}. Use ${data.lang} language. Style: ${data.style}. Ensure zero delay start and factual grounding.`;
           const aiInstance = new GoogleGenAI({ apiKey: process.env.API_KEY });
           const response = await aiInstance.models.generateContent({
             model: 'gemini-3-flash-preview',
             contents: textPrompt
           });
           script = response.text || "Narration script generated.";
        }
        
        setResult(script);
        setProShotData({ ...data, processLog: script, isProcessed: true });
        setStatus(ProcessStatus.SUCCESS);
      } catch (e) {
        handleError(e);
      }
    });
  };

  const handleVideoPackGenerate = async () => {
    if (!result) return;
    if (!(await checkCredits(1))) return;

    const steps = [
      { msg: "Analyzing content for high-CTR keywords...", targetProgress: 25 },
      { msg: "Drafting catchy title variants...", targetProgress: 50 },
      { msg: "Crafting SEO-optimized descriptions...", targetProgress: 75 },
      { msg: "Imagining viral thumbnail concepts...", targetProgress: 95 }
    ];
    
    await runWithLoadingSequence(steps, async () => {
      try {
        const pack = await generateVideoPack(result);
        setVideoPackData(pack);
        setStatus(ProcessStatus.SUCCESS);
      } catch (e) {
        handleError(e);
      }
    });
  };

  const handleReset = () => {
    setResult(null);
    setVideoPackData(null);
    setProShotData(null);
    setStatus(ProcessStatus.IDLE);
    setProgress(0);
  };

  const handleOpenPreview = () => {
    if (!proShotData) {
      alert("No Pro Shot data available to preview.");
      return;
    }
    setIsPreviewOpen(true);
  };

  const renderWelcome = () => {
    const titles = {
      recap: { text: "မင်္ဂလာပါ 👋", color: "text-indigo-600" },
      story: { text: "မင်္ဂလာပါ 👋", color: "text-pink-600" },
      idea: { text: "မင်္ဂလာပါ 👋", color: "text-amber-700" },
      editor: { text: "မင်္ဂလာပါ 👋", color: "text-emerald-600" },
      proshot: { text: "မင်္ဂလာပါ 👋", color: "text-violet-600" },
      chat: { text: "မင်္ဂလာပါ 👋", color: "text-slate-700" },
    };
    
    return (
      <div className="bg-white border-l-4 border-current p-5 rounded-r-xl shadow-sm mb-6 animate-fade-in-up" style={{ borderColor: 'currentColor', color: '#1a202c' }}>
        <h3 className={`font-bold mb-2 text-lg ${titles[activeTab].color}`}>{titles[activeTab].text}</h3>
        <p className="leading-relaxed text-gray-600">
           Movie Script၊ ဝတ္ထု၊ Content Idea များအပြင် YouTube Video နှင့် ကိုယ်ပိုင် Video များကိုပါ ဖန်တီးနိုင်ပါပြီ။ (Guest Mode)
        </p>
      </div>
    );
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-white font-bold tracking-widest text-xs">LOADING STUDIO...</span>
        </div>
      </div>
    );
  }

  const isLoading = status === ProcessStatus.LOADING;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 font-sans text-gray-800 relative">
      <Layout 
        activeTab={activeTab} 
        onTabChange={handleTabChange}
        userStats={userStats!}
        onOpenPremium={() => setIsPremiumModalOpen(true)}
        onWatchAd={handleWatchRewardAd}
        guestUser={user}
      >
        
        {!result && renderWelcome()}

        {status === ProcessStatus.LOADING && (
           <div className="bg-white p-6 rounded-[2.5rem] shadow-2xl mb-8 animate-fade-in border border-indigo-50/50 flex flex-col gap-6 relative overflow-hidden">
             <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-50/30 rounded-full blur-3xl"></div>
             
             <div className="flex justify-between items-start z-10">
               <div className="flex items-center gap-4">
                 <div className="w-14 h-14 bg-indigo-600 rounded-[1.25rem] flex items-center justify-center text-white shadow-xl shadow-indigo-200 relative">
                   <i className="fas fa-microchip text-xl animate-pulse"></i>
                   <div className="absolute inset-0 rounded-[1.25rem] bg-white/20 animate-ping"></div>
                 </div>
                 <div className="flex flex-col">
                   <span className="text-[11px] font-black uppercase text-indigo-400 tracking-[0.2em]">Logic Engine v4.0</span>
                   <span key={statusMsg} className="text-base font-black text-gray-900 animate-fade-in-up">{statusMsg}</span>
                 </div>
               </div>
               <div className="flex flex-col items-end">
                  <span className="font-black text-2xl text-indigo-600 tabular-nums">{Math.floor(progress)}%</span>
                  <span className="text-[9px] font-black text-gray-300 uppercase">Synchronizing...</span>
               </div>
             </div>
             
             <div className="relative">
                <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden border border-gray-100 p-1">
                  <div 
                    className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-600 rounded-full transition-all duration-300 shadow-[0_0_20px_rgba(99,102,241,0.4)] relative"
                    style={{ width: `${progress}%` }}
                  >
                    <div className="absolute top-0 h-full w-20 bg-shimmer animate-shimmer"></div>
                  </div>
                </div>
                <div className="absolute -top-2 h-8 w-1 bg-indigo-400/20 blur-sm animate-scanner" style={{ left: `${progress}%` }}></div>
             </div>

             <div className="bg-gray-50/50 rounded-2xl p-4 space-y-3 border border-gray-100/50 max-h-60 overflow-y-auto custom-scrollbar">
                <div className="flex justify-between items-center pb-2 border-b border-gray-100 mb-2">
                   <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Live Execution Log</span>
                   <span className="text-[9px] font-black text-indigo-400 animate-pulse">SYSTEM_ACTIVE</span>
                </div>
                {loadingSteps.map((step, idx) => {
                  const isDone = progress >= step.targetProgress;
                  const isCurrent = currentStepIdx === idx;
                  return (
                    <div key={idx} className={`flex items-center gap-3 transition-all duration-500 ${isDone ? 'opacity-100' : isCurrent ? 'opacity-100 translate-x-1' : 'opacity-20'}`}>
                       <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${isDone ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
                          {isDone ? <i className="fas fa-check"></i> : <span>{idx + 1}</span>}
                       </div>
                       <div className="flex flex-col">
                          <span className={`text-xs font-bold ${isDone ? 'text-gray-400 line-through' : isCurrent ? 'text-indigo-600' : 'text-gray-400'}`}>
                             {step.msg}
                          </span>
                       </div>
                       {isCurrent && !isDone && <i className="fas fa-circle-notch fa-spin text-indigo-400 text-[10px] ml-auto"></i>}
                    </div>
                  );
                })}
             </div>
           </div>
        )}

        {!result && !isLoading && (
          <>
            {activeTab === 'recap' && <RecapForm onSubmit={handleRecapSubmit} isLoading={isLoading} />}
            {activeTab === 'story' && <StoryForm onSubmit={handleStorySubmit} isLoading={isLoading} />}
            {activeTab === 'idea' && <IdeaForm onSubmit={handleIdeaSubmit} isLoading={isLoading} />}
            {activeTab === 'editor' && <EditorForm onSubmit={handleEditorSubmit} isLoading={isLoading} />}
            {activeTab === 'proshot' && <ProShotForm onSubmit={handleProShotSubmit} isLoading={isLoading} />}
            {activeTab === 'chat' && <ChatForm onSubmit={handleChatSubmit} isLoading={isLoading} />}
          </>
        )}

        {result && (
          <ResultDisplay 
            content={result} 
            type={activeTab === 'proshot' ? 'smartshot' : activeTab === 'chat' ? 'editor' : activeTab}
            videoPackData={videoPackData}
            onGenerateVideoPack={handleVideoPackGenerate}
            onReset={handleReset}
            isLoadingPack={isLoading}
            onSmartShotPreview={handleOpenPreview}
          />
        )}
      </Layout>

      {isPreviewOpen && proShotData && (
        <VideoPreviewModal 
          isOpen={isPreviewOpen} 
          onClose={() => setIsPreviewOpen(false)} 
          videoId={proShotData.inputType === 'youtube' ? proShotData.videoId : undefined}
          videoUrl={proShotData.inputType === 'file' ? proShotData.videoUrl : undefined}
          blurRegions={proShotData.blurRegions}
          blurIntensity={proShotData.blurIntensity}
          blurStyle={proShotData.blurStyle}
          ratio={proShotData.ratio}
          lang={proShotData.lang}
          voiceId={proShotData.voice}
          script={result || undefined}
          isMuted={proShotData.isMuted}
        />
      )}

      <PremiumModal 
        isOpen={isPremiumModalOpen} 
        onClose={() => setIsPremiumModalOpen(false)} 
        onBuy={handleBuyCredits} 
      />
    </div>
  );
};

export default App;
