
import React from 'react';

interface HeaderProps {
    onOpenTutorial: () => void;
}

const BookIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
);

const HelpIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

export const Header: React.FC<HeaderProps> = ({ onOpenTutorial }) => {
  return (
    <header className="bg-white/80 backdrop-blur-lg sticky top-0 z-10 border-b border-slate-200 flex-shrink-0">
      <div className="container mx-auto px-4 md:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center">
            <div>
                <h1 className="text-xl md:text-2xl font-semibold text-slate-900">
                    Basque Translator
                </h1>
                <p className="text-sm text-slate-500 font-light">
                    Expert Spanish to Basque translation.
                </p>
            </div>
        </div>

        <nav className="flex items-center space-x-2 md:space-x-4">
            <a 
                href="http://ehulku.ehu.eus/ehulku/moduluak/estekak/estekak.v2.aspx?id=21&locale=eu-ES" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
            >
                <BookIcon />
                <span className="hidden md:inline">Linguistic Guide</span>
            </a>
            <button 
                onClick={onOpenTutorial}
                className="flex items-center px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
            >
                <HelpIcon />
                <span className="hidden md:inline">How to Use</span>
            </button>
        </nav>
      </div>
    </header>
  );
};
