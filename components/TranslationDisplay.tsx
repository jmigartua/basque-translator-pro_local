import React, { useState, useEffect, useRef } from 'react';
import { ResizablePanels } from './ResizablePanels.tsx';

// Define the type for the File System Access API handle
declare global {
    interface Window {
        showSaveFilePicker: (options?: any) => Promise<any>;
    }
}

interface TranslationDisplayProps {
  originalText: string | null;
  translatedText: string | null;
  fileName: string | null;
  onSavePreferences: (originalSpanish: string, originalTranslation: string, corrected: string) => void;
  showSuccess: boolean;
}

const DownloadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

const SaveIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
);

const Panel: React.FC<{ title: React.ReactNode; children: React.ReactNode; }> = ({ title, children }) => (
    <div className="h-full w-full flex flex-col bg-white rounded-lg overflow-hidden border border-slate-200">
        <div className="p-3 border-b border-slate-200 flex-shrink-0">
            {typeof title === 'string' ? <h3 className="font-semibold text-base text-slate-700">{title}</h3> : title}
        </div>
        <div className={`flex-grow overflow-auto`}>
            {children}
        </div>
    </div>
);

const Placeholder: React.FC<{ text: string }> = ({ text }) => (
    <div className="p-4 text-sm text-slate-500 flex items-center justify-center h-full">
        <p className="text-center">{text}</p>
    </div>
);


export const TranslationDisplay: React.FC<TranslationDisplayProps> = ({ 
    originalText, 
    translatedText, 
    fileName, 
    onSavePreferences,
    showSuccess 
}) => {
    const [editedText, setEditedText] = useState(translatedText || '');
    const originalRef = useRef<HTMLPreElement>(null);
    const aiRef = useRef<HTMLPreElement>(null);
    const userRef = useRef<HTMLTextAreaElement>(null);
    const activeScroller = useRef<EventTarget | null>(null);

    useEffect(() => {
        setEditedText(translatedText || '');
    }, [translatedText]);

    const handleScroll = (e: React.UIEvent<HTMLElement>) => {
        if (activeScroller.current !== e.currentTarget) return;

        const { scrollTop } = e.currentTarget;
        const refs = [originalRef, aiRef, userRef];

        refs.forEach(ref => {
            if (ref.current && ref.current !== e.currentTarget) {
                ref.current.scrollTop = scrollTop;
            }
        });
    };

    const handleMouseEnter = (e: React.MouseEvent<HTMLElement>) => {
        activeScroller.current = e.currentTarget;
    };
    
    const handleMouseLeave = () => {
        activeScroller.current = null;
    };

    const handleDownload = async () => {
        if (!editedText) return;
        const baseName = (fileName || 'translation.txt').split('.').slice(0, -1).join('.');
        const suggestedName = `${baseName}.qmd`;

        if ('showSaveFilePicker' in window) {
            try {
                const handle = await window.showSaveFilePicker({
                    suggestedName,
                    types: [{
                        description: 'Quarto Markdown File',
                        accept: { 'text/markdown': ['.qmd'] },
                    }],
                });
                const writable = await handle.createWritable();
                await writable.write(editedText);
                await writable.close();
            } catch (err) {
                if ((err as DOMException).name !== 'AbortError') {
                  console.error('File save failed:', err);
                }
            }
        } else {
            // Fallback for older browsers
            const blob = new Blob([editedText], { type: 'text/markdown;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = suggestedName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        }
    };
    
    const handleSave = () => {
        if (originalText && translatedText) {
            onSavePreferences(originalText, translatedText, editedText);
        }
    };

    const yourVersionTitle = (
        <div className="flex justify-between items-center">
            <h3 className="font-semibold text-base text-slate-700">Your Version</h3>
            {originalText && (
                <div className="flex space-x-2">
                    <button 
                        onClick={handleSave}
                        className="flex items-center px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-400 transition-colors disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                        disabled={!translatedText || translatedText.trim() === editedText.trim()}
                        title="Save your edits to improve future translations"
                    >
                        <SaveIcon /> Save Preferences
                    </button>
                    <button 
                        onClick={handleDownload}
                        className="flex items-center px-3 py-1.5 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900/50 transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed"
                        disabled={!translatedText}
                        title="Download the edited translation as a .qmd file"
                    >
                        <DownloadIcon /> Download
                    </button>
                </div>
            )}
        </div>
    );

    return (
         <div className="h-full flex flex-col">
            {showSuccess && (
                <div className="mb-4 bg-green-50 border border-green-200 text-green-800 p-4 rounded-md flex-shrink-0" role="alert">
                    <p className="font-semibold">Preferences Saved!</p>
                    <p className="text-sm">Your corrections will be used to improve future translations.</p>
                </div>
            )}
            <div className="flex-1 min-h-0">
                <ResizablePanels direction="vertical">
                    <Panel title="Original (Spanish)">
                        {originalText ? (
                            <pre 
                                ref={originalRef}
                                onScroll={handleScroll}
                                onMouseEnter={handleMouseEnter}
                                onMouseLeave={handleMouseLeave}
                                className="p-4 text-sm whitespace-pre-wrap break-words w-full h-full font-mono text-slate-700 overflow-auto"
                            >
                                {originalText}
                            </pre>
                        ) : (
                           <Placeholder text="Upload a file from the sidebar to view the original text." />
                        )}
                    </Panel>
                    <ResizablePanels direction="horizontal">
                        <Panel title="AI Translation (Basque)">
                            {translatedText ? (
                                <pre 
                                    ref={aiRef}
                                    onScroll={handleScroll}
                                    onMouseEnter={handleMouseEnter}
                                    onMouseLeave={handleMouseLeave}
                                    className="p-4 text-sm whitespace-pre-wrap break-words w-full h-full font-mono text-slate-700 overflow-auto"
                                >
                                    {translatedText}
                                </pre>
                            ) : (
                                <Placeholder text={originalText ? "Translation will appear here." : "Translate a file to see the AI version."} />
                            )}
                        </Panel>
                        <Panel title={yourVersionTitle}>
                            {translatedText ? (
                                <textarea
                                    ref={userRef}
                                    onScroll={handleScroll}
                                    onMouseEnter={handleMouseEnter}
                                    onMouseLeave={handleMouseLeave}
                                    value={editedText}
                                    onChange={(e) => setEditedText(e.target.value)}
                                    className="p-4 text-sm whitespace-pre-wrap break-words font-mono bg-white text-slate-800 w-full h-full resize-none border-0 focus:ring-2 focus:ring-inset focus:ring-slate-400 overflow-auto"
                                    aria-label="Editable Basque translation"
                                />
                            ) : (
                                <Placeholder text={originalText ? "Editable version will appear here." : "Translate a file to edit the result."} />
                            )}
                        </Panel>
                    </ResizablePanels>
                </ResizablePanels>
            </div>
        </div>
    );
};
