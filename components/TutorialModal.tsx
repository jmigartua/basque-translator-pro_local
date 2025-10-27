

import React from 'react';

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CloseIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

export const TutorialModal: React.FC<TutorialModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div 
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" 
        onClick={onClose}
        aria-modal="true"
        role="dialog"
    >
      <div 
        className="bg-white w-full max-w-2xl max-h-[90vh] rounded-lg shadow-2xl flex flex-col border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center p-4 border-b border-slate-200 flex-shrink-0">
          <h2 className="text-xl font-semibold text-slate-800">How to Use the Translator</h2>
          <button 
            onClick={onClose} 
            className="p-2 text-slate-500 hover:bg-slate-100 rounded-full"
            aria-label="Close tutorial"
          >
            <CloseIcon />
          </button>
        </div>
        <div className="p-6 overflow-y-auto text-slate-600 space-y-4 font-light">
            <p>This tool is designed to provide high-quality translations while learning from your corrections. Follow these steps to get the most out of it:</p>
            <ol className="list-decimal list-inside space-y-3 pl-2">
                <li>
                    <strong className="font-medium text-slate-700">Upload Your File:</strong> Click the upload area to select a Spanish text file (<code className="bg-slate-100 text-sm rounded px-1.5 py-1 border border-slate-200">.txt</code>, <code className="bg-slate-100 text-sm rounded px-1.5 py-1 border border-slate-200">.md</code>, <code className="bg-slate-100 text-sm rounded px-1.5 py-1 border border-slate-200">.qmd</code>, or <code className="bg-slate-100 text-sm rounded px-1.5 py-1 border border-slate-200">.docx</code>).
                </li>
                <li>
                    <strong className="font-medium text-slate-700">Translate:</strong> Once your file is selected, click the "Translate to Basque" button. The AI will process the text based on its linguistic rules and your saved preferences.
                </li>
                <li>
                    <strong className="font-medium text-slate-700">Review & Edit:</strong> Compare the "Original (Spanish)" with the "AI Translation (Basque)". Make any necessary corrections or stylistic changes in the "Your Version" panel. The panels scroll together to make comparison easy.
                </li>
                <li>
                    <strong className="font-medium text-slate-700">Save Your Preferences:</strong> This is the most powerful step! If you've made edits, click the <strong className="font-normal text-slate-600">"Save Preferences"</strong> button. This teaches the AI about your preferences, improving the quality of all future translations. The 10 most recent corrections are used.
                </li>
                <li>
                    <strong className="font-medium text-slate-700">Download:</strong> Click the <strong className="font-normal text-slate-600">"Download"</strong> button to save your final, edited translation as a Quarto markdown (<code className="bg-slate-100 text-sm rounded px-1.5 py-1 border border-slate-200">.qmd</code>) file.
                </li>
            </ol>
            <p className="pt-2 text-sm text-slate-500">
                You can manage your user name and view your saved preference snippets in the sidebar on the left.
            </p>
        </div>
        <div className="p-4 bg-slate-50 text-right rounded-b-lg border-t border-slate-200 flex-shrink-0">
             <button onClick={onClose} className="px-5 py-2 bg-slate-900 text-white rounded-md hover:bg-slate-700 font-semibold text-sm">Got it!</button>
        </div>
      </div>
    </div>
  );
};
