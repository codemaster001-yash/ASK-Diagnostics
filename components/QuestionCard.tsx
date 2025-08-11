import React, { useState } from 'react';
import { getAnswerForQuestion } from '../services/geminiService';
import type { AnswerResponse } from '../types';
import LoadingSpinner from './LoadingSpinner';

interface QuestionCardProps {
  question: string;
  topic: string;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ question, topic }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [answer, setAnswer] = useState<AnswerResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAnswer = async () => {
    if (answer) { // Don't re-fetch if we already have the answer
      setIsExpanded(!isExpanded);
      return;
    }
    
    setIsLoading(true);
    setIsExpanded(true);
    setError(null);

    try {
      const result = await getAnswerForQuestion(question, topic);
      setAnswer(result);
    } catch (e: any) {
      setError(e.message || 'Failed to get answer.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-gray-700/50 rounded-lg border border-gray-600 transition-all duration-300">
      <button
        onClick={fetchAnswer}
        className="w-full text-left p-4 flex justify-between items-center hover:bg-gray-700 rounded-t-lg"
        aria-expanded={isExpanded}
      >
        <p className="text-md font-medium text-white">{question}</p>
        <svg
          className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
          xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isExpanded && (
        <div className="p-4 border-t border-gray-600 animate-fade-in">
          {isLoading && (
            <div className="flex items-center gap-2 text-gray-400">
              <LoadingSpinner />
              <span>Fetching explanation...</span>
            </div>
          )}
          {error && <p className="text-red-400">{error}</p>}
          {answer && (
            <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{answer.answer}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default QuestionCard;
