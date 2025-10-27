
import React, { useRef } from 'react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  fileName: string | null;
  disabled: boolean;
}

const FileIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
);

const UploadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
    </svg>
);


export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, fileName, disabled }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-4">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept=".txt,.md,.qmd,.docx"
        disabled={disabled}
      />
      <div 
        onClick={handleClick}
        className={`w-full p-6 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors duration-300 ${disabled ? 'cursor-not-allowed bg-slate-100' : 'border-slate-300 hover:border-slate-400 hover:bg-slate-50'}`}
      >
        <div className="flex flex-col items-center justify-center">
          <UploadIcon />
          <p className="mt-2 font-medium text-slate-600">
            Click to upload a file
          </p>
          <p className="text-xs text-slate-500">
            (.txt, .md, .qmd, or .docx)
          </p>
        </div>
      </div>
      {fileName && (
        <div className="flex items-center justify-center bg-slate-100 text-slate-700 p-3 rounded-md text-sm font-medium">
          <FileIcon />
          <span>{fileName}</span>
        </div>
      )}
    </div>
  );
};