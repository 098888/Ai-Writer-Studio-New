import React, { useEffect, useState } from 'react';
import { AdState } from '../types';

interface AdOverlayProps {
  adState: AdState;
  onClose: () => void;
}

export const AdOverlay: React.FC<AdOverlayProps> = ({ adState, onClose }) => {
  const [timeLeft, setTimeLeft] = useState(adState.duration);

  useEffect(() => {
    setTimeLeft(adState.duration);
  }, [adState.duration, adState.isOpen]);

  useEffect(() => {
    if (!adState.isOpen) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (adState.onComplete) adState.onComplete();
          // Auto close logic can be handled by parent or manual close button enabling
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [adState.isOpen, adState.onComplete]);

  if (!adState.isOpen) return null;

  const isReward = adState.type === 'reward';

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-6 text-white animate-fade-in-up">
      <div className="absolute top-4 right-4 bg-gray-800 px-3 py-1 rounded-full text-xs font-mono text-gray-400">
        ADVERTISEMENT
      </div>

      <div className="w-full max-w-md bg-gray-900 border border-gray-700 rounded-2xl p-8 text-center shadow-2xl relative overflow-hidden">
        {/* Animated Background Effect */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gray-800">
          <div 
            className="h-full bg-indigo-500 transition-all duration-1000 ease-linear"
            style={{ width: `${(timeLeft / adState.duration) * 100}%` }}
          />
        </div>

        <div className="mb-6 relative">
          <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-indigo-500/30 relative">
             {isReward ? (
                <i className="fas fa-gift text-3xl text-yellow-400 animate-bounce"></i>
             ) : (
                <i className="fas fa-ad text-3xl text-indigo-400"></i>
             )}
             
             {/* Countdown Circle Overlay */}
             <div className="absolute -top-2 -right-2 bg-red-600 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shadow-lg border-2 border-gray-900">
               {timeLeft}
             </div>
          </div>
          <h2 className="text-2xl font-bold mb-2">
            {isReward ? 'Earning Credits...' : 'Sponsor Message'}
          </h2>
          <p className="text-gray-400 text-sm">
            {adState.message}
          </p>
        </div>

        {/* Fake Ad Content for Demo */}
        <div className="bg-white/5 rounded-xl p-4 mb-6 border border-white/10">
          <div className="flex items-center gap-3 mb-2 text-left">
            <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
              <i className="fas fa-shopping-cart"></i>
            </div>
            <div>
              <div className="font-bold text-sm">Super Store App</div>
              <div className="text-xs text-gray-400">Shop Online Now</div>
            </div>
          </div>
          <div className="h-24 bg-gray-800 rounded-lg flex items-center justify-center text-xs text-gray-500">
             [Video Ad Placeholder]
          </div>
        </div>

        <button
          onClick={onClose}
          disabled={timeLeft > 0}
          className={`w-full py-3 rounded-xl font-bold transition-all duration-300 flex items-center justify-center gap-2
            ${timeLeft > 0 
              ? 'bg-gray-700 text-gray-500 cursor-not-allowed' 
              : 'bg-white text-gray-900 hover:bg-gray-100 shadow-lg scale-105'
            }`}
        >
          {timeLeft > 0 ? (
            <>
              <i className="fas fa-lock"></i>
              Skip in {timeLeft}s
            </>
          ) : (
            <>
              <i className="fas fa-times"></i>
              Close Ad
            </>
          )}
        </button>
      </div>
    </div>
  );
};
