import React, { useState } from 'react';
import { generateExplorationQuestions } from '../services/geminiService';
import type { ExploreResponse } from '../types';
import LoadingSpinner from './LoadingSpinner';
import QuestionCard from './QuestionCard';
import { CompassIcon } from '../constants';

const ExploreScreen: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exploreData, setExploreData] = useState<ExploreResponse | null>(null);

  const handleStartExploration = async (e: React.FormEvent, getNewQuestions = false) => {
    e.preventDefault();
    if (!topic.trim()) {
      setError('Please enter a topic to explore.');
      return;
    }

    setIsLoading(true);
    setError(null);
    if (!getNewQuestions) {
        setExploreData(null); // Clear previous results when starting a new topic
    }

    try {
      const existingQs = getNewQuestions ? exploreData?.suggested_questions || [] : [];
      const result = await generateExplorationQuestions(topic, existingQs);
      setExploreData(result);
    } catch (e: any) {
      setError(e.message || 'An error occurred during exploration.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="bg-gray-800 rounded-lg shadow-2xl p-6 md:p-8 mb-8">
        <div className="flex items-center gap-3 mb-4">
          <CompassIcon className="w-8 h-8 text-cyan-400" />
          <div>
            <h2 className="text-2xl font-bold text-white">Topic Explorer</h2>
            <p className="text-gray-400">Get guided questions to understand any topic more deeply.</p>
          </div>
        </div>
        <form onSubmit={handleStartExploration}>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., The ethics of gene editing"
              className="flex-grow bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
              required
            />
            <button
              type="submit"
              disabled={isLoading || !topic.trim()}
              className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-800 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-md transition-all duration-200"
            >
              {isLoading ? 'Thinking...' : 'Start Exploring'}
            </button>
          </div>
        </form>
      </div>

      {error && (
        <div className="bg-red-800/50 border border-red-700 text-red-200 p-4 rounded-lg mb-4 text-center">
            <p>{error}</p>
        </div>
      )}

      {isLoading && !exploreData && (
        <div className="flex flex-col items-center justify-center bg-gray-800 rounded-lg p-10">
          <LoadingSpinner />
          <p className="text-gray-400 mt-4 animate-pulse">Generating guiding questions...</p>
        </div>
      )}

      {exploreData && (
        <div className="animate-fade-in-up">
            <div className="bg-gray-800 rounded-lg shadow-2xl p-6 md:p-8">
                <p className="text-gray-300 text-center italic mb-6">{exploreData.guiding_statement}</p>
                <div className="space-y-3">
                    {exploreData.suggested_questions.map((q, index) => (
                        <QuestionCard key={`${topic}-${index}`} question={q} topic={topic} />
                    ))}
                </div>
                <div className="mt-6 text-center">
                    <button
                        onClick={(e) => handleStartExploration(e, true)}
                        disabled={isLoading}
                        className="bg-gray-600 hover:bg-gray-500 disabled:bg-gray-800 disabled:cursor-not-allowed text-white font-bold py-2 px-5 rounded-md transition-colors"
                    >
                       {isLoading ? 'Thinking...' : 'Ask Different Questions'}
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default ExploreScreen;
