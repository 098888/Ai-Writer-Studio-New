import React, { useState } from 'react';
import { InputGroup } from '../InputGroup';
import { Button } from '../Button';
import { IdeaFormData } from '../../types';

interface IdeaFormProps {
  onSubmit: (data: IdeaFormData) => void;
  isLoading: boolean;
}

export const IdeaForm: React.FC<IdeaFormProps> = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState<IdeaFormData>({
    topic: '',
    platform: 'YouTube Video'
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = () => {
    if (!formData.topic) {
      alert('Please enter a topic.');
      return;
    }
    onSubmit(formData);
  };

  const inputClass = "w-full p-3 border-2 border-gray-200 rounded-lg bg-gray-50 focus:bg-white focus:border-amber-500 transition-colors outline-none text-gray-700";

  return (
    <div className="space-y-2">
      <div className="bg-amber-50 border border-amber-100 p-4 rounded-lg mb-4 text-sm text-amber-900">
          <i className="fas fa-lightbulb mr-1"></i> CONTENT IDEA GENERATOR | Content Idea ဖန်တီးခြင်း
      </div>

      <InputGroup label="1. Topic/Keyword | ၁။ ခေါင်းစဉ်/Keyword" themeColor="text-amber-800">
        <input 
          type="text" 
          name="topic" 
          value={formData.topic}
          onChange={handleChange}
          className={inputClass} 
          placeholder="e.g., AI in Myanmar" 
        />
      </InputGroup>

      <InputGroup label="2. Platform | ၂။ Platform" themeColor="text-amber-800">
        <select name="platform" value={formData.platform} onChange={handleChange} className={inputClass}>
          <option value="YouTube Video">YOUTUBE VIDEO</option>
          <option value="Blog Post">BLOG POST</option>
          <option value="TikTok/Shorts">TIKTOK/SHORTS</option>
          <option value="Facebook Post">FACEBOOK POST</option>
        </select>
      </InputGroup>

      <Button 
        variant="amber" 
        fullWidth 
        onClick={handleSubmit} 
        isLoading={isLoading}
        icon={<i className="fas fa-lightbulb"></i>}
        className="mt-4"
      >
        GENERATE IDEAS | Idea ရယူမည်
      </Button>
    </div>
  );
};