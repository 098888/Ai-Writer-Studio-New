import React, { useState } from 'react';
import { InputGroup } from '../InputGroup';
import { Button } from '../Button';
import { StoryFormData } from '../../types';

interface StoryFormProps {
  onSubmit: (data: StoryFormData) => void;
  isLoading: boolean;
}

export const StoryForm: React.FC<StoryFormProps> = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState<StoryFormData>({
    genre: 'Adventure',
    tone: 'Emotional & Touching',
    length: 'Medium Length (approx. 1000 words)',
    prompt: '',
    specialRequest: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = () => {
    if (!formData.prompt) {
      alert('Please enter a story prompt.');
      return;
    }
    onSubmit(formData);
  };

  const inputClass = "w-full p-3 border-2 border-gray-200 rounded-lg bg-gray-50 focus:bg-white focus:border-pink-500 transition-colors outline-none text-gray-700";

  return (
    <div className="space-y-2">
      <div className="bg-pink-50 border border-pink-100 p-4 rounded-lg mb-4 text-sm text-pink-800">
          <i className="fas fa-sparkles mr-1"></i> CREATIVE STORY GENERATOR | တီထွင်ဖန်တီး ဝတ္ထုရေးသားခြင်း
      </div>

      <InputGroup label="1. Genre | ၁။ အမျိုးအစား" themeColor="text-pink-700">
        <select name="genre" value={formData.genre} onChange={handleChange} className={inputClass}>
          <option value="Adventure">ADVENTURE | စွန့်စားခန်း</option>
          <option value="Horror/Ghost Story">HORROR/GHOST STORY | သရဲဝတ္ထု/ထိတ်လန့်</option>
          <option value="Sci-Fi">SCI-FI | သိပ္ပံစိတ်ကူးယဉ်</option>
          <option value="Romance">ROMANCE | အချစ်</option>
          <option value="Fantasy">FANTASY | စိတ်ကူးယဉ်</option>
          <option value="Thriller">THRILLER | သည်းထိတ်ရင်ဖို</option>
        </select>
      </InputGroup>

      <InputGroup label="2. Tonal Style | ၂။ ရေးသားဟန်" themeColor="text-pink-700">
        <select name="tone" value={formData.tone} onChange={handleChange} className={inputClass}>
          <option value="Emotional & Touching">Emotional | ခံစားမှုအသားပေး</option>
          <option value="Dark & Gritty">Dark | အမှောင်ဘက်လွှမ်းသော</option>
          <option value="Humorous & Witty">Humorous | ဟာသနှောသော</option>
          <option value="Inspiring">Inspiring | စိတ်ခွန်အားပေးသော</option>
          <option value="Suspenseful">Suspenseful | ရင်တထိတ်ထိတ်</option>
        </select>
      </InputGroup>

      <InputGroup label="3. Length | ၃။ အရှည်" themeColor="text-pink-700">
        <select name="length" value={formData.length} onChange={handleChange} className={inputClass}>
          <option value="Short Story (approx. 500 words)">Short | အတို</option>
          <option value="Medium Length (approx. 1000 words)">Medium | အလယ်အလတ်</option>
          <option value="Long Story (approx. 1500+ words)">Long | အရှည်</option>
        </select>
      </InputGroup>

      <InputGroup label="4. Story Prompt | ၄။ ဇာတ်လမ်းအကျဉ်း" themeColor="text-pink-700">
        <textarea 
          name="prompt" 
          rows={4}
          value={formData.prompt}
          onChange={handleChange}
          className={inputClass} 
          placeholder="e.g., A detective finds a golden key under the moonlight..." 
        />
      </InputGroup>

      <InputGroup label="5. Special Request | ၅။ အထူးတောင်းဆိုချက်" themeColor="text-pink-700" subText="* ဇာတ်ကောင်နာမည်၊ ရေးသားပုံစံတို့ကို ထည့်သွင်းနိုင်ပါသည်။">
        <input 
          type="text" 
          name="specialRequest" 
          value={formData.specialRequest}
          onChange={handleChange}
          className={inputClass} 
          placeholder="e.g., Hero: Kyaw Gyi, Villain: U Mya, Style: Dark Fantasy..." 
        />
      </InputGroup>

      <Button 
        variant="pink" 
        fullWidth 
        onClick={handleSubmit} 
        isLoading={isLoading}
        icon={<i className="fas fa-feather-alt"></i>}
        className="mt-4"
      >
        WRITE STORY | ဝတ္ထုရေးမည်
      </Button>
    </div>
  );
};