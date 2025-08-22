
import React from 'react';
import { ICONS } from '../constants';

interface HeaderProps {
  onLogoClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onLogoClick }) => {
  return (
    <header className="bg-gray-900/70 backdrop-blur-sm sticky top-0 z-50 border-b border-gray-700/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center">
            <button onClick={onLogoClick} className="flex-shrink-0 flex items-center gap-2 text-white hover:text-cyan-400 transition-colors">
              <span className="text-cyan-500">{ICONS.logo}</span>
              <span className="font-bold text-xl">CodeInsight Architect</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
