import React, { useState } from 'react';
import type { GeminiAction } from '../types';
import { CopyIcon } from '../constants';

interface TestActionProps {
  action: GeminiAction;
  onSubmit: (userInput: string) => void;
  disabled: boolean;
}

const TestAction: React.FC<TestActionProps> = ({ action, onSubmit, disabled }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (action.instructions) {
      navigator.clipboard.writeText(action.instructions).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }, (err) => {
        console.error('Could not copy text: ', err);
      });
    }
  };

  return (
    <div className="bg-gray-700/50 p-5 rounded-lg border border-gray-600">
      <h5 className="text-md font-semibold text-white mb-2">{action.label}</h5>
      {action.instructions && (
        <div className="relative mb-4">
          <p className="text-gray-400 whitespace-pre-wrap pr-10">{action.instructions}</p>
          <button 
            onClick={handleCopy} 
            className="absolute -top-2 -right-2 text-gray-400 hover:text-white p-2 rounded-md transition-colors"
            aria-label="Copy instructions"
            disabled={disabled}
          >
            {copied ? <span className="text-xs text-cyan-400">Copied!</span> : <CopyIcon className="w-5 h-5" />}
          </button>
        </div>
      )}
      <button
        onClick={() => onSubmit(`Completed test: ${action.label}`)}
        className="w-full sm:w-auto bg-gray-600 hover:bg-gray-500 disabled:bg-gray-800 disabled:cursor-not-allowed text-white font-bold py-2 px-6 rounded-md transition-all duration-200"
        disabled={disabled}
      >
        I have completed this test
      </button>
    </div>
  );
};

export default TestAction;