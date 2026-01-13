
import React, { useState } from 'react';
import { InputGroup } from '../InputGroup';
import { Button } from '../Button';

interface ChatFormProps {
  onSubmit: (prompt: string) => void;
  isLoading: boolean;
}

export const ChatForm: React.FC<ChatFormProps> = ({ onSubmit, isLoading }) => {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = () => {
    if (!prompt.trim()) {
      alert('Please enter a message.');
      return;
    }
    if (prompt.length > 2000) {
      alert('Message is too long (Max 2000 characters).');
      return;
    }
    onSubmit(prompt);
  };

  const inputClass = "w-full p-4 bg-slate-50 border-2 border-slate-100 focus:border-indigo-500 rounded-2xl font-bold transition-all outline-none text-sm min-h-[150px] resize-none";

  return (
    <div className="space-y-4 animate-fade-in-up">
      <div className="bg-slate-100 border border-slate-200 p-5 rounded-[2rem] text-sm text-slate-700 flex items-center gap-4">
          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-400 shadow-sm shrink-0">
             <i className="fas fa-robot text-2xl"></i>
          </div>
          <div>
            <div className="font-black uppercase tracking-widest text-[10px] text-indigo-600 mb-1">AI Assistant</div>
            <p className="font-bold opacity-70">ဘာမေးမလဲ? မြန်မာလိုဖြစ်စေ အင်္ဂလိပ်လိုဖြစ်စေ မေးမြန်းနိုင်ပါတယ်။</p>
          </div>
      </div>

      <InputGroup label="Your Message | မေးမြန်းလိုသောအကြောင်းအရာ" themeColor="text-slate-800">
        <div className="relative">
          <textarea 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className={inputClass} 
            placeholder="Type your question here..."
            maxLength={2000}
          />
          <div className="absolute bottom-4 right-4 text-[10px] font-black text-slate-400 bg-white/80 px-2 py-1 rounded-full backdrop-blur-sm">
             {prompt.length} / 2000
          </div>
        </div>
      </InputGroup>

      <Button 
        variant="indigo" 
        fullWidth 
        onClick={handleSubmit} 
        isLoading={isLoading}
        icon={<i className="fas fa-paper-plane"></i>}
        className="!py-5 !rounded-3xl shadow-xl !bg-slate-800 hover:!bg-indigo-600"
      >
        SEND MESSAGE | မေးမည်
      </Button>
    </div>
  );
};
