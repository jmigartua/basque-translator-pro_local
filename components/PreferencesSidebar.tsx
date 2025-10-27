

import React, { useState, useEffect } from 'react';
import type { UserRule } from '../App.tsx';
import { Instructions } from './Instructions.tsx';
import { FileUpload } from './FileUpload.tsx';
import { TextInput } from './TextInput.tsx';
import { ErrorDisplay } from './ErrorDisplay.tsx';
import { Spinner } from './Spinner.tsx';

interface PreferencesPanelProps {
    rules: UserRule[];
    onDeleteRule: (id: string) => void;
    user: string;
    onSetUser: (name: string) => void;
    onFileSelect: (file: File) => void;
    fileName: string | null;
    onTranslate: () => void;
    isLoading: boolean;
    error: string | null;
    originalText: string | null;
    inputMode: 'file' | 'text';
    onInputModeChange: (mode: 'file' | 'text') => void;
    onTextChange: (text: string) => void;
}

const TrashIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);

export const PreferencesSidebar: React.FC<PreferencesPanelProps> = ({ 
    rules, 
    onDeleteRule, 
    user, 
    onSetUser,
    onFileSelect,
    fileName,
    onTranslate,
    isLoading,
    error,
    originalText,
    inputMode,
    onInputModeChange,
    onTextChange,
}) => {
    const [userName, setUserName] = useState(user);

    useEffect(() => {
        setUserName(user);
    }, [user]);

    const handleUserSave = () => {
        if (userName.trim()) {
            onSetUser(userName.trim());
        } else {
            setUserName(user); // Revert if empty
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <Instructions />
                <div className="mt-6 space-y-4">
                    <div className="flex p-1 bg-slate-100 rounded-lg">
                        <button
                            onClick={() => onInputModeChange('file')}
                            className={`w-1/2 py-2 text-sm font-semibold rounded-md transition-colors ${inputMode === 'file' ? 'bg-white text-slate-800 shadow' : 'bg-transparent text-slate-600 hover:bg-slate-200'}`}
                            aria-pressed={inputMode === 'file'}
                        >
                            Upload File
                        </button>
                        <button
                            onClick={() => onInputModeChange('text')}
                            className={`w-1/2 py-2 text-sm font-semibold rounded-md transition-colors ${inputMode === 'text' ? 'bg-white text-slate-800 shadow' : 'bg-transparent text-slate-600 hover:bg-slate-200'}`}
                            aria-pressed={inputMode === 'text'}
                        >
                            Paste Text
                        </button>
                    </div>

                    {inputMode === 'file' ? (
                        <FileUpload onFileSelect={onFileSelect} fileName={fileName} disabled={isLoading} />
                    ) : (
                        <TextInput onTextChange={onTextChange} value={originalText || ''} disabled={isLoading} />
                    )}

                    {error && <ErrorDisplay message={error} />}
                    <button
                        onClick={onTranslate}
                        disabled={isLoading || !originalText}
                        className="w-full px-8 py-3 bg-slate-900 text-white font-semibold text-base rounded-md hover:bg-slate-700 focus:outline-none focus:ring-4 focus:ring-slate-900/20 disabled:bg-slate-300 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
                    >
                        {isLoading ? (
                            <div className="flex items-center justify-center">
                                <Spinner />
                                <span className="ml-3">Translating...</span>
                            </div>
                        ) : (
                            'Translate to Basque'
                        )}
                    </button>
                </div>
            </div>

            <div className="border-t border-slate-200 pt-6">
                <h3 className="font-semibold text-lg text-slate-800">User Settings</h3>
                <div className="flex items-center space-x-2 mt-2">
                    <input
                        type="text"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        onBlur={handleUserSave}
                        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
                        className="flex-grow p-2 border border-slate-300 rounded-md bg-white focus:ring-2 focus:ring-slate-400 focus:border-slate-400"
                        placeholder="Enter your name or ID"
                    />
                     <button onClick={handleUserSave} className="px-4 py-2 bg-slate-800 text-white rounded-md hover:bg-slate-700 text-sm font-semibold">Save</button>
                </div>
            </div>

            <div className="border-t border-slate-200 pt-6">
                <h3 className="font-semibold text-lg text-slate-800 mb-4">Saved Preferences ({rules.length}/10)</h3>
                <div className="space-y-3">
                    {rules.length > 0 ? (
                        rules.slice().reverse().map(rule => (
                            <div key={rule.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-xs text-slate-500">
                                            <span className="font-medium">{rule.user}</span> - {new Date(rule.timestamp).toLocaleDateString()}
                                        </p>
                                        <p className="mt-1 text-sm text-slate-700 italic">
                                            "..., {rule.userCorrection.slice(0, 40).trim()}..."
                                        </p>
                                    </div>
                                    <button 
                                        onClick={() => onDeleteRule(rule.id)}
                                        className="p-2 text-red-500 hover:bg-red-100 rounded-full"
                                        aria-label={`Delete rule from ${new Date(rule.timestamp).toLocaleString()}`}
                                    >
                                        <TrashIcon />
                                    </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-sm text-slate-500 text-center py-4">No preferences saved yet. Edit a translation and click "Save" to start.</p>
                    )}
                </div>
            </div>
        </div>
    );
};
