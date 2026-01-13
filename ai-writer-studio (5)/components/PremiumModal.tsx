import React from 'react';

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBuy: (amount: number) => void;
}

export const PremiumModal: React.FC<PremiumModalProps> = ({ isOpen, onClose, onBuy }) => {
  if (!isOpen) return null;

  const plans = [
    { credits: 100, price: '25,000', label: 'Starter', popular: false },
    { credits: 250, price: '60,000', label: 'Creator', popular: true },
    { credits: 500, price: '110,000', label: 'Pro Studio', popular: false },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-fade-in-up">
      <div className="bg-white w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row h-[85vh] md:h-auto">
        
        {/* Left Side: Benefits */}
        <div className="w-full md:w-2/5 bg-gradient-to-br from-indigo-900 to-violet-800 p-8 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
          
          <div>
            <h2 className="text-3xl font-bold mb-2">Go Premium <i className="fas fa-crown text-yellow-400 ml-1"></i></h2>
            <p className="text-indigo-200 mb-8 text-sm">Unlock the full power of AI Writer Studio.</p>
            
            <div className="space-y-6">
              <div className="flex gap-4 items-start">
                <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center shrink-0">
                  <i className="fas fa-ban text-yellow-300"></i>
                </div>
                <div>
                  <h4 className="font-bold">No Ads</h4>
                  <p className="text-xs text-indigo-200">Enjoy an interruption-free experience.</p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center shrink-0">
                  <i className="fas fa-video text-yellow-300"></i>
                </div>
                <div>
                  <h4 className="font-bold">Pro Video Tools</h4>
                  <p className="text-xs text-indigo-200">High-quality AI dubbing & translations.</p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center shrink-0">
                  <i className="fas fa-bolt text-yellow-300"></i>
                </div>
                <div>
                  <h4 className="font-bold">Fast Processing</h4>
                  <p className="text-xs text-indigo-200">Priority access to servers.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 text-xs text-indigo-300">
             * Credits do not expire.
          </div>
        </div>

        {/* Right Side: Plans */}
        <div className="w-full md:w-3/5 p-8 bg-gray-50 overflow-y-auto">
           <div className="flex justify-between items-center mb-6">
             <h3 className="text-xl font-bold text-gray-800">Select Credit Pack</h3>
             <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition">
               <i className="fas fa-times text-xl"></i>
             </button>
           </div>

           <div className="grid gap-4">
             {plans.map((plan, idx) => (
               <div key={idx} className={`relative border-2 rounded-2xl p-4 cursor-pointer transition-all hover:shadow-lg ${plan.popular ? 'border-indigo-500 bg-white shadow-md' : 'border-gray-200 bg-white hover:border-indigo-300'}`} onClick={() => onBuy(plan.credits)}>
                  {plan.popular && (
                    <div className="absolute top-0 right-0 bg-indigo-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl rounded-tr-lg">
                      BEST VALUE
                    </div>
                  )}
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center font-bold text-xl">
                        <i className="fas fa-coins"></i>
                      </div>
                      <div>
                        <h4 className="font-bold text-lg text-gray-800">{plan.credits} Credits</h4>
                        <span className="text-xs text-gray-500 uppercase font-semibold tracking-wider">{plan.label}</span>
                      </div>
                    </div>
                    <div className="text-right">
                       <div className="font-bold text-xl text-indigo-700">{plan.price} Ks</div>
                    </div>
                  </div>
               </div>
             ))}
           </div>

           <div className="mt-8 bg-white border border-gray-200 p-4 rounded-xl">
              <h4 className="font-bold text-gray-800 mb-3 text-sm">Payment Methods</h4>
              <div className="flex gap-3">
                 <div className="h-10 w-16 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-xs">KPay</div>
                 <div className="h-10 w-16 bg-yellow-500 rounded flex items-center justify-center text-white font-bold text-xs">Wave</div>
                 <div className="h-10 w-16 bg-green-600 rounded flex items-center justify-center text-white font-bold text-xs">CB Pay</div>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                Clicking a plan will simulate a successful payment for this demo.
              </p>
           </div>
        </div>
      </div>
    </div>
  );
};
