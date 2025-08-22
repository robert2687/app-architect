
import React, { useState, useEffect } from 'react';
import { Codebase } from '../types';
import { getCodebases } from '../services/api';
import CodebaseCard from '../components/ProjectCard';
import Spinner from '../components/Spinner';
import { ICONS } from '../constants';

interface DashboardProps {
  onSelectProject: (codebaseId: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onSelectProject }) => {
  const [codebases, setCodebases] = useState<Codebase[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCodebases = async () => {
      setIsLoading(true);
      try {
        const data = await getCodebases();
        setCodebases(data);
      } catch (error) {
        console.error("Failed to fetch codebases", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCodebases();
  }, []);

  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><Spinner /></div>;
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-white">Codebase Dashboard</h1>
      </div>

      {codebases.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {codebases.map((project) => (
            <CodebaseCard key={project.id} project={project} onSelect={onSelectProject} />
          ))}
        </div>
      ) : (
         <div className="text-center py-16 bg-gray-800/50 border border-dashed border-gray-700 rounded-lg">
            <h3 className="text-xl font-semibold text-white">No Codebases Found</h3>
            <p className="text-gray-400 mt-2">Connect your repositories to begin analysis.</p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
