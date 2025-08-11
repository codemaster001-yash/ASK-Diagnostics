import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { Session, HistoryItem, GeminiResponse, GeminiAction } from '../types';
import { getSessionById, updateSession } from '../services/dbService';
import { generateNextStep } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';
import ActionRenderer from './ActionRenderer';

interface DiagnosticScreenProps {
  sessionId: number;
  onGoHome: () => void;
}

const DiagnosticScreen: React.FC<DiagnosticScreenProps> = ({ sessionId, onGoHome }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  const fetchSessionData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getSessionById(sessionId);
      if (data) {
        setSession(data);
        // If the session only has the initial user prompt, automatically trigger the first AI step.
        if (data.history.length === 1 && data.history[0].role === 'user') {
          await processNextStep(data, "Let's begin the diagnosis.");
        }
      } else {
        setError('Session not found.');
      }
    } catch (e) {
      setError('Failed to load session data.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  useEffect(() => {
    fetchSessionData();
  }, [fetchSessionData]);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session?.history]);

  const processNextStep = async (currentSession: Session, userInput: string) => {
    setIsLoading(true);
    setError(null);

    const updatedHistory: HistoryItem[] = [
      ...currentSession.history,
      { role: 'user', content: userInput, timestamp: new Date().toISOString() },
    ];
    
    // Optimistically update the UI with the user's message
    const tempSessionState = { ...currentSession, history: updatedHistory };
    setSession(tempSessionState);


    try {
      const aiResponse = await generateNextStep(currentSession.domain, updatedHistory);
      const finalHistory: HistoryItem[] = [
        ...updatedHistory,
        { role: 'model', content: aiResponse, timestamp: new Date().toISOString() },
      ];
      const updatedSession = { ...currentSession, history: finalHistory };
      
      setSession(updatedSession);
      await updateSession(updatedSession);
    } catch (e: any) {
      setError(e.message || 'An error occurred.');
      // Revert to previous state on error
      setSession(currentSession);
    } finally {
      setIsLoading(false);
    }
  };

  const handleActionSubmit = (userInput: string) => {
    if (session) {
      processNextStep(session, userInput);
    }
  };

  const lastModelResponse = session?.history.slice().reverse().find(h => h.role === 'model')?.content as GeminiResponse | undefined;
  const isConcluded = !!lastModelResponse?.required_actions.some(a => a.type === 'conclusion');

  return (
    <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-6 h-full">
      {/* Sidebar / History */}
      <aside className="w-full md:w-1/3 lg:w-1/4 bg-gray-800 rounded-lg p-4 flex flex-col shadow-lg">
          <h3 className="text-lg font-semibold text-white border-b border-gray-700 pb-2 mb-4">Diagnostic Log</h3>
          <div className="overflow-y-auto flex-grow pr-2">
            {session?.history.map((item, index) => (
              <div key={index} className="mb-3 text-sm">
                {item.role === 'user' && (
                  <p className="text-cyan-300"><strong className="font-medium">You:</strong> {item.content as string}</p>
                )}
                {item.role === 'model' && (
                  <p className="text-gray-400"><strong className="font-medium text-purple-300">AI:</strong> {(item.content as GeminiResponse).current_hypothesis}</p>
                )}
              </div>
            ))}
          </div>
          <button onClick={onGoHome} className="mt-4 text-center w-full bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-md transition-colors duration-200">
            End Session
          </button>
      </aside>

      {/* Main Content */}
      <div className="w-full md:w-2/3 lg:w-3/4 flex flex-col">
        {error && (
            <div className="bg-red-800/50 border border-red-700 text-red-200 p-4 rounded-lg mb-4">
                <p className="font-bold">An Error Occurred</p>
                <p>{error}</p>
            </div>
        )}

        {lastModelResponse && !isLoading && (
            <div className="bg-gray-800 rounded-lg p-6 shadow-lg animate-fade-in">
              <div className="mb-6">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-purple-400 mb-1">Current Hypothesis</h4>
                <p className="text-lg text-white">{lastModelResponse.current_hypothesis}</p>
              </div>
              <div className="mb-6">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-purple-400 mb-1">Explanation</h4>
                <p className="text-gray-300 leading-relaxed">{lastModelResponse.explanation}</p>
              </div>
              <div>
                <h4 className="text-sm font-semibold uppercase tracking-wider text-purple-400 mb-3">Required Actions</h4>
                <div className="space-y-4">
                    {lastModelResponse.required_actions.map((action, index) => (
                        <ActionRenderer key={index} action={action} onSubmit={handleActionSubmit} disabled={isConcluded} />
                    ))}
                </div>
              </div>
            </div>
        )}
        
        {isLoading && (
            <div className="flex-grow flex flex-col items-center justify-center bg-gray-800 rounded-lg p-6">
                <LoadingSpinner />
                <p className="text-gray-400 mt-4 animate-pulse">AI is thinking...</p>
            </div>
        )}
        <div ref={endOfMessagesRef} />
      </div>
    </div>
  );
};

export default DiagnosticScreen;