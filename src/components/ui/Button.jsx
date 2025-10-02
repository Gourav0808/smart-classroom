import React from 'react';

export const Button = ({ children, onClick, className = 'bg-indigo-600 hover:bg-indigo-700', disabled = false, icon: Icon }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`px-4 py-2 text-white font-medium rounded-lg transition-all shadow-md active:shadow-none ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} flex items-center justify-center space-x-2`}
  >
    {Icon && <Icon className="w-5 h-5" />}
    <span>{children}</span>
  </button>
);
