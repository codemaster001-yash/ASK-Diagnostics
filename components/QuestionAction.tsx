import React, { useState } from 'react';
import type { GeminiAction } from '../types';

interface QuestionActionProps {
  action: GeminiAction;
  onSubmit: (userInput: string) => void;
  disabled: boolean;
}

const QuestionAction: React.FC<QuestionActionProps> = ({ action, onSubmit, disabled }) => {
  const [selectedValue, setSelectedValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedValue) {
      onSubmit(selectedValue);
    }
  };

  return (
    <div className="bg-gray-700/50 p-5 rounded-lg border border-gray-600">
      <form onSubmit={handleSubmit}>
        <fieldset>
          <legend className="text-md font-semibold text-white mb-3">{action.label}</legend>
          <div className="space-y-3">
            {action.options?.map((option, index) => (
              <label key={index} className="flex items-center p-3 bg-gray-700 rounded-md hover:bg-gray-600 transition-colors cursor-pointer">
                <input
                  type="radio"
                  name={`question-${action.label}`}
                  value={option}
                  checked={selectedValue === option}
                  onChange={(e) => setSelectedValue(e.target.value)}
                  className="h-4 w-4 text-cyan-500 bg-gray-600 border-gray-500 focus:ring-cyan-600"
                  disabled={disabled}
                />
                <span className="ml-3 text-gray-300">{option}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <button
          type="submit"
          disabled={!selectedValue || disabled}
          className="mt-4 w-full sm:w-auto bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-800 disabled:cursor-not-allowed text-white font-bold py-2 px-6 rounded-md transition-all duration-200"
        >
          Submit Answer
        </button>
      </form>
    </div>
  );
};

export default QuestionAction;