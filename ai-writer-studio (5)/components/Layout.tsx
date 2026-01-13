
import React, { useState } from 'react';
import { TabType, UserStats } from '../types';

interface LayoutProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  children: React.ReactNode;
  userStats: UserStats;
  onOpenPremium: () => void;
  onWatchAd: () => void;
  guestUser?: any;
}

export const Layout: React.FC<LayoutProps> = ({ 
  activeTab, 
  onTabChange, 
  children, 
  userStats, 
  onOpenPremium,
  onWatchAd,
  guestUser
}) => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  
  const headerStyles = {
    recap: 'bg-indigo-600',
    story: 'bg-pink-600',
    idea: 'bg-amber-700',
    editor: 'bg-emerald-600',
    proshot: 'bg-violet-700',
    chat: 'bg-slate-700'
  };

  const icons = {
    recap: 'fas fa-pen-nib',
    story: 'fas fa-feather-alt',
    idea: 'fas fa-lightbulb',
    editor: 'fas fa-edit',
    proshot: 'fas fa-video',
    chat: 'fas fa-robot'
  };

  const getTabClass = (tab: TabType, current: TabType) => {
    const base = "flex-1 py-4 text-center cursor-pointer transition-all duration-300 text-sm font-bold flex flex-col sm:flex-row items-center justify-center gap-2 border-b-2";
    if (tab === current) {
      const colors = {
        recap: 'text-indigo-600 border-indigo-600 bg-indigo-50',
        story: 'text-pink-600 border-pink-600 bg-pink-50',
        idea: 'text-amber-700 border-amber-700 bg-amber-50',
        editor: 'text-emerald-600 border-emerald-600 bg-emerald-50',
        proshot: 'text-violet-600 border-violet-600 bg-violet-50',
        chat: 'text-slate-700 border-slate-700 bg-slate-50'
      };
      return `${base} ${colors[tab]}`;
    }
    return `${base} text-gray-400 border-transparent hover:text-gray-600 hover:bg-gray-50`;
  };

  return (
    <div className="w-full max-w-4xl mx-auto bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[95vh] md:h-[90vh]">
      {/* Top Bar with Profile & Credits */}
      <div className="bg-gray-900 text-white p-3 flex justify-between items-center text-sm shadow-md z-50">
        <div className="flex items-center gap-3 relative">
           {guestUser && (
             <div className="relative">
                <button 
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center gap-2 hover:bg-gray-800 p-1 pr-3 rounded-full transition"
                >
                   <img src={guestUser.photoURL} className="w-8 h-8 rounded-full border-2 border-indigo-500" alt="Avatar"/>
                   <span className="font-bold text-xs hidden sm:block truncate max-w-[100px]">{guestUser.displayName}</span>
                </button>
                
                {showProfileMenu && (
                  <div className="absolute top-10 left-0 w-48 bg-white text-gray-900 rounded-xl shadow-2xl border border-gray-100 py-2 animate-fade-in">
                     <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Test Session</p>
                        <p className="text-xs font-bold truncate">{guestUser.email}</p>
                     </div>
                  </div>
                )}
             </div>
           )}
           {userStats?.isPremium && <span className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-black text-[9px] font-black px-2 py-0.5 rounded-full"><i className="fas fa-crown"></i> TEST PRO</span>}
        </div>

        <div className="flex items-center gap-3">
           <div className="flex items-center gap-2 bg-gray-800 px-3 py-1 rounded-full border border-gray-700">
              <i className="fas fa-coins text-yellow-400"></i>
              <span className="font-bold">{userStats?.credits || 0}</span>
           </div>

           <button 
             onClick={onOpenPremium}
             className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg shadow transition transform hover:scale-105"
           >
             <i className="fas fa-plus-circle mr-1"></i> ADD CREDITS
           </button>
        </div>
      </div>

      <div className={`${headerStyles[activeTab]} p-6 text-center transition-colors duration-500 ease-in-out shrink-0 relative overflow-hidden`}>
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
        
        <h1 
          key={activeTab}
          className="text-3xl md:text-4xl font-extrabold text-white mb-2 relative z-10 drop-shadow-md flex items-center justify-center gap-3 animate-fade-in-up"
        >
          <i className={`${icons[activeTab]} animate-bounce-dots`}></i>
          {activeTab === 'recap' && 'Movie Recap Studio'}
          {activeTab === 'story' && 'Story Writer'}
          {activeTab === 'idea' && 'Content Ideas'}
          {activeTab === 'editor' && 'AI Editor'}
          {activeTab === 'proshot' && 'Pro Shot Studio'}
          {activeTab === 'chat' && 'AI Smart Assistant'}
        </h1>
        <p className="text-white/90 text-sm md:text-base font-medium relative z-10">
          Professional AI Tools for Myanmar Creators (Guest Mode)
        </p>
      </div>

      <div className="flex bg-white shadow-sm overflow-x-auto shrink-0 no-scrollbar">
        <div onClick={() => onTabChange('recap')} className={getTabClass('recap', activeTab)}>
          <i className="fas fa-film text-lg"></i> RECAP
        </div>
        <div onClick={() => onTabChange('story')} className={getTabClass('story', activeTab)}>
          <i className="fas fa-book-open text-lg"></i> STORY
        </div>
        <div onClick={() => onTabChange('idea')} className={getTabClass('idea', activeTab)}>
          <i className="fas fa-lightbulb text-lg"></i> IDEA
        </div>
        <div onClick={() => onTabChange('editor')} className={getTabClass('editor', activeTab)}>
          <i className="fas fa-edit text-lg"></i> EDITOR
        </div>
        <div onClick={() => onTabChange('proshot')} className={getTabClass('proshot', activeTab)}>
          <i className="fas fa-video text-lg"></i> PRO SHOT
        </div>
        <div onClick={() => onTabChange('chat')} className={getTabClass('chat', activeTab)}>
          <i className="fas fa-robot text-lg"></i> CHAT
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-gray-50/50 custom-scrollbar">
        {children}
      </div>
    </div>
  );
};
