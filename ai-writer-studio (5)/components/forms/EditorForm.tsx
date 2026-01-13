import React, { useState } from 'react';
import { InputGroup } from '../InputGroup';
import { Button } from '../Button';
import { EditorFormData } from '../../types';

interface EditorFormProps {
  onSubmit: (data: EditorFormData) => void;
  isLoading: boolean;
}

export const EditorForm: React.FC<EditorFormProps> = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState<EditorFormData>({
    text: '',
    command: 'Improve Writing'
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = () => {
    if (!formData.text) {
      alert('Please enter text to edit.');
      return;
    }
    onSubmit(formData);
  };

  const inputClass = "w-full p-3 border-2 border-gray-200 rounded-lg bg-gray-50 focus:bg-white focus:border-emerald-500 transition-colors outline-none text-gray-700";

  return (
    <div className="space-y-2">
      <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-lg mb-4 text-sm text-emerald-900">
          <i className="fas fa-edit mr-1"></i> AI TEXT EDITOR | AI စာသားတည်းဖြတ်သူ (PRO)
      </div>

      <InputGroup label="1. Text to Edit | ၁။ တည်းဖြတ်ရန် စာသား" themeColor="text-emerald-800">
        <textarea 
          name="text" 
          rows={6}
          value={formData.text}
          onChange={handleChange}
          className={inputClass} 
          placeholder="Enter text you want to edit with AI..." 
        />
      </InputGroup>

      <InputGroup label="2. Editing Command | ၂။ တည်းဖြတ်ရန် အမိန့်" themeColor="text-emerald-800">
        <select name="command" value={formData.command} onChange={handleChange} className={inputClass}>
            <option value="Improve Writing">IMPROVE WRITING | ပိုကောင်းအောင်ရေးရန်</option>
            <option value="Fix Grammar & Spelling">FIX GRAMMAR & SPELLING | သဒ္ဒါနှင့်စာလုံးပေါင်းပြင်ရန်</option>
            <option value="Make Shorter">MAKE SHORTER | ပိုတိုအောင်လုပ်ရန်</option>
            <option value="Make Longer">MAKE LONGER | ပိုရှည်အောင်လုပ်ရန်</option>
            <option value="Change Tone to Professional">CHANGE TONE TO PROFESSIONAL | ပရော်ဖက်ရှင်နယ်လေသံ</option>
            <option value="Change Tone to Casual">CHANGE TONE TO CASUAL | ပေါ့ပေါ့ပါးပါးလေသံ</option>
            <option value="Translate to Burmese">TRANSLATE TO BURMESE | မြန်မာဘာသာသို့ ပြန်ဆိုရန်</option>
            <option value="Translate to English">TRANSLATE TO ENGLISH | အင်္ဂလိပ်ဘာသာသို့ ပြန်ဆိုရန်</option>
        </select>
      </InputGroup>

      <Button 
        variant="emerald" 
        fullWidth 
        onClick={handleSubmit} 
        isLoading={isLoading}
        icon={<i className="fas fa-check-circle"></i>}
        className="mt-4"
      >
        EDIT WITH AI | AI ဖြင့် တည်းဖြတ်မည်
      </Button>
    </div>
  );
};