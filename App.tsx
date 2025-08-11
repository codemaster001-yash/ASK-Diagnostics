
import React, { useState } from 'react';
import HomeScreen from './components/HomeScreen';
import DiagnosticScreen from './components/DiagnosticScreen';
import ExploreScreen from './components/ExploreScreen';
import type { Session } from './types';
import { AppState } from './types';
import Layout from './components/Layout';
import { AppLogo, CompassIcon } from './constants';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.Home);
  const [currentSessionId, setCurrentSessionId] = useState<number | null>(null);

  const handleStartNewSession = (sessionId: number) => {
    setCurrentSessionId(sessionId);
    setAppState(AppState.Diagnostic);
  };

  const handleLoadSession = (sessionId: number) => {
    setCurrentSessionId(sessionId);
    setAppState(AppState.Diagnostic);
  };

  const handleGoHome = () => {
    setCurrentSessionId(null);
    setAppState(AppState.Home);
  };

  const handleGoToExplore = () => {
    setCurrentSessionId(null);
    setAppState(AppState.Explore);
  };

  return (
    <Layout>
      <header className="p-4 border-b border-gray-700 flex justify-between items-center">
        <div className="flex items-center gap-3 cursor-pointer" onClick={handleGoHome}>
          <AppLogo className="w-8 h-8 text-cyan-400" />
          <h1 className="text-xl font-bold text-white tracking-tight">ASK Diagnostics</h1>
        </div>
        <button 
          onClick={handleGoToExplore} 
          className="flex items-center gap-2 text-gray-300 hover:text-cyan-400 transition-colors p-2 rounded-lg hover:bg-gray-800"
          aria-label="Go to explore screen"
        >
            <CompassIcon className="w-6 h-6" />
            <span className="hidden sm:inline font-medium">Explore</span>
        </button>
      </header>
      <main className="flex-grow p-4 md:p-6 lg:p-8 overflow-y-auto">
        {appState === AppState.Home && (
          <HomeScreen onStartNewSession={handleStartNewSession} onLoadSession={handleLoadSession} />
        )}
        {appState === AppState.Diagnostic && currentSessionId !== null && (
          <DiagnosticScreen sessionId={currentSessionId} onGoHome={handleGoHome} />
        )}
        {appState === AppState.Explore && (
            <ExploreScreen />
        )}
      </main>
    </Layout>
  );
};

export default App;