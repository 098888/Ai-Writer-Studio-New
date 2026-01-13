import React, { useState } from 'react';
import { InputGroup } from '../InputGroup';
import { Button } from '../Button';
import { RecapFormData } from '../../types';

interface RecapFormProps {
  onSubmit: (data: RecapFormData) => void;
  isLoading: boolean;
}

export const RecapForm: React.FC<RecapFormProps> = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState<RecapFormData>({
    contentType: 'Movie',
    title: '',
    length: 'medium (8-12 minute video)',
    style: 'Detailed Scene-by-Scene Narration',
    specialRequest: '',
    season: '',
    episode: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = () => {
    if (!formData.title) {
      alert('Please enter a title.');
      return;
    }
    onSubmit(formData);
  };

  const inputClass = "w-full p-3 border-2 border-gray-200 rounded-lg bg-gray-50 focus:bg-white focus:border-indigo-500 transition-colors outline-none text-gray-700";

  return (
    <div className="space-y-2">
      <InputGroup label="1. Content Type | ၁။ အမျိုးအစား">
        <div className="grid grid-cols-2 gap-3">
          <label className="cursor-pointer relative group">
            <input 
              type="radio" 
              name="contentType" 
              value="Movie" 
              checked={formData.contentType === 'Movie'}
              onChange={handleChange}
              className="peer sr-only" 
            />
            <div className="p-4 text-center border-2 border-gray-200 rounded-xl peer-checked:border-indigo-500 peer-checked:bg-indigo-50 peer-checked:text-indigo-700 transition hover:bg-gray-50 flex flex-col items-center justify-center gap-2">
              <i className="fas fa-film text-2xl"></i> 
              <span className="font-bold">MOVIE</span>
            </div>
            {formData.contentType === 'Movie' && (
              <div className="absolute top-2 right-2 text-indigo-600 bg-white rounded-full p-0.5 shadow-sm">
                 <i className="fas fa-check-circle text-lg"></i>
              </div>
            )}
          </label>
          <label className="cursor-pointer relative group">
            <input 
              type="radio" 
              name="contentType" 
              value="TV Series" 
              checked={formData.contentType === 'TV Series'}
              onChange={handleChange}
              className="peer sr-only" 
            />
            <div className="p-4 text-center border-2 border-gray-200 rounded-xl peer-checked:border-indigo-500 peer-checked:bg-indigo-50 peer-checked:text-indigo-700 transition hover:bg-gray-50 flex flex-col items-center justify-center gap-2">
              <i className="fas fa-tv text-2xl"></i> 
              <span className="font-bold">TV SERIES</span>
            </div>
            {formData.contentType === 'TV Series' && (
              <div className="absolute top-2 right-2 text-indigo-600 bg-white rounded-full p-0.5 shadow-sm">
                 <i className="fas fa-check-circle text-lg"></i>
              </div>
            )}
          </label>
        </div>
      </InputGroup>

      {formData.contentType === 'TV Series' && (
        <InputGroup label="Series Details | ဇာတ်လမ်းတွဲ အချက်အလက်" themeColor="text-indigo-600" subText="* တိကျသော အပိုင်းကို ရှာဖွေရန် ဖြည့်စွက်ပါ။ (Optional)">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-gray-500 uppercase">Season</span>
              <input 
                type="text" 
                name="season" 
                value={formData.season}
                onChange={handleChange}
                className={inputClass} 
                placeholder="e.g., 1" 
              />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-gray-500 uppercase">Episode</span>
              <input 
                type="text" 
                name="episode" 
                value={formData.episode}
                onChange={handleChange}
                className={inputClass} 
                placeholder="e.g., 5" 
              />
            </div>
          </div>
        </InputGroup>
      )}

      <InputGroup label="2. Title | ၂။ ဇာတ်ကားအမည်">
        <input 
          type="text" 
          name="title" 
          value={formData.title}
          onChange={handleChange}
          className={inputClass} 
          placeholder="e.g., Parasite, Breaking Bad..." 
        />
      </InputGroup>

      <InputGroup label="3. Script Length | ၃။ Script အရှည်">
        <select 
          name="length" 
          value={formData.length}
          onChange={handleChange}
          className={inputClass}
        >
          <option value="short (3-5 minute video)">SHORT (3-5 MINS)</option>
          <option value="medium (8-12 minute video)">MEDIUM (8-12 MINS)</option>
          <option value="long (15+ minute video)">LONG (15+ MINS)</option>
          <option value="extra long (15-30 minute video)">EXTRA LONG (15-30 MINS)</option>
        </select>
      </InputGroup>

      <InputGroup label="4. Script Style | ၄။ Script ပုံစံ">
        <select 
          name="style" 
          value={formData.style}
          onChange={handleChange}
          className={inputClass}
        >
          <option value="Detailed Scene-by-Scene Narration">DETAILED SCENE-BY-SCENE | ၁။ အသေးစိတ် အစအဆုံးဇာတ်လမ်းလိုက်</option>
          <option value="Mystery/Suspense">MYSTERY/SUSPENSE | ၂။ လျှို့ဝှက်ချက်ဖော်ထုတ်ခြင်း</option>
          <option value="Analysis/Review Hybrid">ANALYSIS/REVIEW HYBRID | ၃။ ဝေဖန်သုံးသပ်ချက်ရောပြီး</option>
        </select>
      </InputGroup>

      <InputGroup label="5. Special Request | ၅။ အထူးတောင်းဆိုချက်">
        <input 
          type="text" 
          name="specialRequest" 
          value={formData.specialRequest}
          onChange={handleChange}
          className={inputClass} 
          placeholder="e.g., Use exciting language..." 
        />
      </InputGroup>

      <Button 
        variant="indigo" 
        fullWidth 
        onClick={handleSubmit} 
        isLoading={isLoading}
        icon={<i className="fas fa-video"></i>}
        className="mt-4"
      >
        SCRIPT ရေးသားပါ
      </Button>
    </div>
  );
};