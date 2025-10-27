
import React from 'react';

interface TextInputProps {
  onTextChange: (text: string) => void;
  value: string;
  disabled: boolean;
}

export const TextInput: React.FC<TextInputProps> = ({ onTextChange, value, disabled }) => {
  return (
    <div className="space-y-4">
      <textarea
        value={value}
        onChange={(e) => onTextChange(e.target.value)}
        disabled={disabled}
        placeholder="Paste your Spanish text here..."
        className="w-full h-40 p-3 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-slate-400 focus:border-slate-400 resize-y transition-colors duration-300 disabled:bg-slate-100 disabled:cursor-not-allowed"
        aria-label="Text input for translation"
      />
    </div>
  );
};
