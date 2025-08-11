
import React, { useState, useEffect, useCallback } from 'react';
import { FullscreenEnterIcon, FullscreenExitIcon } from '../constants';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleFullscreenChange = useCallback(() => {
    setIsFullscreen(!!document.fullscreenElement);
  }, []);

  useEffect(() => {
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [handleFullscreenChange]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        alert(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-gray-200">
      {children}
      <button
        onClick={toggleFullscreen}
        className="fixed bottom-4 right-4 bg-gray-700/50 backdrop-blur-sm text-gray-300 hover:bg-gray-600 hover:text-white rounded-full p-3 transition-all duration-200 z-50"
        aria-label="Toggle Fullscreen"
      >
        {isFullscreen ? (
          <FullscreenExitIcon className="w-6 h-6" />
        ) : (
          <FullscreenEnterIcon className="w-6 h-6" />
        )}
      </button>
    </div>
  );
};

export default Layout;
