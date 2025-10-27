
import React from 'react';

const InfoIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

export const Instructions: React.FC = () => {
    return (
        <div>
            <div className="flex items-center">
                <InfoIcon />
                <h2 className="text-xl font-semibold text-slate-800">How it works</h2>
            </div>
            <p className="mt-2 text-slate-600 max-w-2xl font-light">
                This tool provides high-fidelity Spanish to Basque translations. It uses a sophisticated AI model instructed with specific linguistic rules from academic Basque resources to ensure accuracy and avoid common translation errors.
            </p>
        </div>
    );
}