import React, { useState, useEffect, useCallback } from 'react';
import type { Session } from '../types';
import { addSession, getAllSessions, deleteSession } from '../services/dbService';
import { DIAGNOSTIC_DOMAINS, TrashIcon } from '../constants';

interface HomeScreenProps {
  onStartNewSession: (sessionId: number) => void;
  onLoadSession: (sessionId: number) => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onStartNewSession, onLoadSession }) => {
  const [domain, setDomain] = useState('');
  const [problem, setProblem] = useState('');
  const [isStarting, setIsStarting] = useState(false);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  const fetchSessions = useCallback(async () => {
    const savedSessions = await getAllSessions();
    setSessions(savedSessions.reverse()); // Show newest first by default
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!problem.trim() || !domain.trim()) {
      alert('Please provide a domain and a problem description.');
      return;
    }
    setIsStarting(true);
    try {
      const newSession: Omit<Session, 'id' | 'createdAt' | 'updatedAt'> = {
        domain: domain.trim(),
        initialProblem: problem.trim(),
        history: [{
          role: 'user',
          content: `Initial Problem: ${problem.trim()}`,
          timestamp: new Date().toISOString()
        }],
      };
      const newSessionId = await addSession(newSession);
      onStartNewSession(newSessionId);
    } catch (error) {
      console.error("Failed to start new session", error);
      alert("Error: Could not start a new session. Check console for details.");
      setIsStarting(false);
    }
  };
  
  const handleDeleteSession = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if(window.confirm('Are you sure you want to delete this session? This action cannot be undone.')) {
        await deleteSession(id);
        fetchSessions();
    }
  };

  const filteredAndSortedSessions = sessions
    .filter(s => s.initialProblem.toLowerCase().includes(searchTerm.toLowerCase()) || s.domain.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      const dateA = new Date(a.updatedAt).getTime();
      const dateB = new Date(b.updatedAt).getTime();
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="bg-gray-800 rounded-lg shadow-2xl p-6 md:p-8 mb-8">
        <h2 className="text-2xl font-bold text-white mb-2">Start a New Diagnosis</h2>
        <p className="text-gray-400 mb-6">Select a domain and describe the initial problem to begin.</p>
        <form onSubmit={handleStart}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="md:col-span-1">
              <label htmlFor="domain" className="block text-sm font-medium text-gray-300 mb-1">Domain of Expertise</label>
              <input
                id="domain"
                type="text"
                list="domain-suggestions"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
                placeholder="e.g., Automotive Repair"
                required
              />
              <datalist id="domain-suggestions">
                {DIAGNOSTIC_DOMAINS.map(d => <option key={d} value={d} />)}
              </datalist>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="problem" className="block text-sm font-medium text-gray-300 mb-1">Initial Problem</label>
               <input
                id="problem"
                type="text"
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                placeholder="e.g., Engine has a rough idle when warm, no codes"
                className="w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
                required
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={isStarting}
            className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-800 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-md transition-all duration-200 flex items-center justify-center gap-2"
          >
            {isStarting ? 'Initializing...' : 'Begin Diagnosis'}
          </button>
        </form>
      </div>

      <div className="bg-gray-800 rounded-lg shadow-2xl p-6 md:p-8">
        <h2 className="text-2xl font-bold text-white mb-4">Previous Sessions</h2>
        <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <input
                type="text"
                placeholder="Filter sessions..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full sm:w-2/3 bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-1 focus:ring-cyan-500 transition"
            />
            <select
                value={sortOrder}
                onChange={e => setSortOrder(e.target.value as 'desc' | 'asc')}
                className="w-full sm:w-1/3 bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-1 focus:ring-cyan-500 transition"
            >
                <option value="desc">Newest First</option>
                <option value="asc">Oldest First</option>
            </select>
        </div>
        <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
          {filteredAndSortedSessions.length > 0 ? filteredAndSortedSessions.map(s => (
            <div key={s.id} onClick={() => onLoadSession(s.id)} className="bg-gray-700 rounded-md p-4 hover:bg-gray-600 cursor-pointer transition-all duration-200 flex justify-between items-center">
              <div>
                <p className="font-semibold text-cyan-400">{s.domain}</p>
                <p className="text-gray-300 truncate">{s.initialProblem}</p>
                <p className="text-xs text-gray-500">Last updated: {new Date(s.updatedAt).toLocaleString()}</p>
              </div>
              <button onClick={(e) => handleDeleteSession(s.id, e)} className="text-gray-500 hover:text-red-500 p-2 rounded-full transition-colors">
                  <TrashIcon className="h-5 w-5" />
              </button>
            </div>
          )) : (
            <p className="text-gray-500 text-center py-4">No previous sessions found.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default HomeScreen;