
import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header.tsx';
import { TranslationDisplay } from './components/TranslationDisplay.tsx';
import { PreferencesSidebar } from './components/PreferencesSidebar.tsx';
import { TutorialModal } from './components/TutorialModal.tsx';
import { translateTextToBasque } from './services/geminiService.ts';

export interface UserRule {
  id: string;
  spanishContext: string;
  aiTranslation: string;
  userCorrection: string;
  timestamp: string;
  user: string;
}

declare const mammoth: any;

const App: React.FC = () => {
  const [originalText, setOriginalText] = useState<string | null>(null);
  const [translatedText, setTranslatedText] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [userRules, setUserRules] = useState<UserRule[]>([]);
  const [showSuccess, setShowSuccess] = useState<boolean>(false);
  const [user, setUser] = useState<string>('Default User');
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const [inputMode, setInputMode] = useState<'file' | 'text'>('file');

  useEffect(() => {
    try {
      const storedRules = localStorage.getItem('basqueUserRules');
      if (storedRules) {
        setUserRules(JSON.parse(storedRules));
      }
      const storedUser = localStorage.getItem('basqueTranslatorUser');
      if (storedUser) {
        setUser(storedUser);
      }
    } catch (e) {
      console.error("Failed to parse from localStorage", e);
      localStorage.removeItem('basqueUserRules');
      localStorage.removeItem('basqueTranslatorUser');
    }
  }, []);

  const handleSetUser = (newUser: string) => {
    setUser(newUser);
    localStorage.setItem('basqueTranslatorUser', newUser);
  };

  const handleInputModeChange = (mode: 'file' | 'text') => {
    setInputMode(mode);
    if (mode === 'text') {
        // When switching to text mode, the concept of a "file" is gone.
        // This prevents showing a filename while the user is editing text.
        setFileName(null);
    }
  };

  const handleTextChange = (text: string) => {
    setOriginalText(text);
    setTranslatedText(null); // Reset translation when input changes
    setError(null);
    setFileName(null); // We are not working with a file
  };

  const handleFileSelect = (file: File) => {
    setError(null);
    setTranslatedText(null);
    setOriginalText(null);
    setFileName(file.name);
    setInputMode('file');

    const extension = file.name.split('.').pop()?.toLowerCase();

    if (extension === 'docx') {
        const reader = new FileReader();
        reader.onload = async (e) => {
            const arrayBuffer = e.target?.result as ArrayBuffer;
            try {
                const result = await mammoth.extractRawText({ arrayBuffer });
                setOriginalText(result.value);
            } catch (err) {
                console.error('Error parsing .docx file:', err);
                setError('Failed to parse the .docx file. It might be corrupted or in an unsupported format.');
                setOriginalText(null);
                setFileName(null);
            }
        };
        reader.onerror = () => {
            setError('Failed to read the file. Please try again.');
            setOriginalText(null);
            setFileName(null);
        };
        reader.readAsArrayBuffer(file);
    } else { // Handle .txt, .md, .qmd
        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target?.result as string;
            setOriginalText(text);
        };
        reader.onerror = () => {
            setError('Failed to read the file. Please try again.');
            setOriginalText(null);
            setFileName(null);
        };
        reader.readAsText(file);
    }
  };

  const handleTranslate = useCallback(async () => {
    if (!originalText) {
      setError('Please upload a file or paste text first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setTranslatedText(null);
    setShowSuccess(false);

    try {
      const translation = await translateTextToBasque(originalText, userRules);
      setTranslatedText(translation);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(`Translation failed: ${err.message}. Please check your API key and network connection.`);
      } else {
        setError('An unknown error occurred during translation.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [originalText, userRules]);

  const handleSavePreferences = (originalSpanish: string, originalTranslation: string, editedTranslation: string) => {
    if (originalTranslation.trim() === editedTranslation.trim()) {
      return; // No changes to save
    }
    const newRule: UserRule = { 
        id: Date.now().toString(),
        spanishContext: originalSpanish,
        aiTranslation: originalTranslation, 
        userCorrection: editedTranslation,
        timestamp: new Date().toISOString(),
        user: user || 'Anonymous',
    };
    // Keep the 10 most recent rules to keep the context manageable
    const updatedRules = [...userRules, newRule].slice(-10); 
    
    setUserRules(updatedRules);
    localStorage.setItem('basqueUserRules', JSON.stringify(updatedRules));

    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleDeleteRule = (ruleId: string) => {
    const updatedRules = userRules.filter(rule => rule.id !== ruleId);
    setUserRules(updatedRules);
    localStorage.setItem('basqueUserRules', JSON.stringify(updatedRules));
  };


  return (
    <>
      <div className="h-screen flex flex-col font-sans text-slate-800 antialiased">
        <Header onOpenTutorial={() => setIsTutorialOpen(true)} />
        <main className="flex flex-1 overflow-hidden">
          {/* --- Left Sidebar --- */}
          <div className="w-80 h-full p-4 overflow-y-auto bg-white border-r border-slate-200 flex-shrink-0">
            <PreferencesSidebar 
              rules={userRules}
              onDeleteRule={handleDeleteRule}
              user={user}
              onSetUser={handleSetUser}
              onFileSelect={handleFileSelect}
              fileName={fileName}
              onTranslate={handleTranslate}
              isLoading={isLoading}
              error={error}
              originalText={originalText}
              inputMode={inputMode}
              onInputModeChange={handleInputModeChange}
              onTextChange={handleTextChange}
            />
          </div>

          {/* --- Main Content Area --- */}
          <div className="flex-1 flex flex-col p-4 md:p-6 overflow-hidden bg-slate-50/50">
            <TranslationDisplay 
                originalText={originalText} 
                translatedText={translatedText} 
                fileName={fileName}
                onSavePreferences={handleSavePreferences}
                showSuccess={showSuccess}
            />
          </div>
        </main>
      </div>
      <TutorialModal isOpen={isTutorialOpen} onClose={() => setIsTutorialOpen(false)} />
    </>
  );
};

export default App;
