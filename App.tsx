
import React, { useState, useCallback } from 'react';
import Dashboard from './pages/Dashboard';
import ProjectView from './pages/ProjectView';
import Header from './components/Header';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'dashboard' | 'project'>('dashboard');
  const [selectedCodebaseId, setSelectedCodebaseId] = useState<string | null>(null);

  const navigateToCodebase = useCallback((codebaseId: string) => {
    setSelectedCodebaseId(codebaseId);
    setCurrentView('project');
  }, []);

  const navigateToDashboard = useCallback(() => {
    setSelectedCodebaseId(null);
    setCurrentView('dashboard');
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 font-sans">
      <Header onLogoClick={navigateToDashboard} />
      <main className="p-4 sm:p-6 lg:p-8">
        {currentView === 'dashboard' && <Dashboard onSelectProject={navigateToCodebase} />}
        {currentView === 'project' && selectedCodebaseId && (
          <ProjectView projectId={selectedCodebaseId} onBackToDashboard={navigateToDashboard} />
        )}
      </main>
    </div>
  );
};

export default App;
