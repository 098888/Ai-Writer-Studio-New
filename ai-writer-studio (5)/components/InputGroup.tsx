import React from 'react';

interface InputGroupProps {
  label: string;
  children: React.ReactNode;
  themeColor?: string;
  subText?: string;
}

export const InputGroup: React.FC<InputGroupProps> = ({ label, children, themeColor = "text-gray-700", subText }) => {
  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-4 animate-fade-in-up">
      <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${themeColor}`}>
        {label}
      </label>
      {children}
      {subText && <p className="text-xs text-gray-400 mt-2">{subText}</p>}
    </div>
  );
};