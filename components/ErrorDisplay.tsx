
import React from 'react';

interface ErrorDisplayProps {
  message: string;
}

const WarningIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-600 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
  </svg>
);

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ message }) => {
  return (
    <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-md" role="alert">
      <div className="flex">
        <WarningIcon />
        <div>
            <p className="font-semibold">Error</p>
            <p className="text-sm">{message}</p>
        </div>
      </div>
    </div>
  );
};