import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'indigo' | 'pink' | 'amber' | 'emerald' | 'red' | 'gray';
  fullWidth?: boolean;
  isLoading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'indigo', 
  fullWidth = false, 
  isLoading = false,
  icon,
  className = '',
  disabled,
  ...props 
}) => {
  const baseClasses = "font-bold py-3 px-6 rounded-xl shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 flex items-center justify-center gap-2 group";
  
  const variants = {
    indigo: "bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-xl",
    pink: "bg-pink-600 hover:bg-pink-700 text-white hover:shadow-xl",
    amber: "bg-amber-700 hover:bg-amber-800 text-white hover:shadow-xl",
    emerald: "bg-emerald-600 hover:bg-emerald-700 text-white hover:shadow-xl",
    red: "bg-red-600 hover:bg-red-700 text-white hover:shadow-xl",
    gray: "bg-gray-200 hover:bg-gray-300 text-gray-800",
  };

  const widthClass = fullWidth ? "w-full" : "";
  const opacityClass = (disabled || isLoading) ? "opacity-50 cursor-not-allowed transform-none" : "";

  return (
    <button 
      className={`${baseClasses} ${variants[variant]} ${widthClass} ${opacityClass} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
           <i className="fas fa-circle-notch fa-spin"></i> Processing...
        </span>
      ) : (
        <>
          <span>{children}</span>
          {icon && <span className="group-hover:translate-x-1 transition-transform">{icon}</span>}
        </>
      )}
    </button>
  );
};