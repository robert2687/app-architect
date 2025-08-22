
import React from 'react';
import { Codebase } from '../types';

interface CodebaseCardProps {
  project: Codebase;
  onSelect: (codebaseId: string) => void;
}

const ComplexityMiniMap: React.FC<{ data: Codebase['previewData'] }> = ({ data }) => {
    if (!data?.complexityHeatmap || data.complexityHeatmap.length === 0) {
        return <div className="h-full bg-gray-700/50 rounded-md flex items-center justify-center text-xs text-gray-500">No preview</div>;
    }

    const sortedData = [...data.complexityHeatmap].sort((a, b) => b.loc - a.loc);
    const totalLoc = sortedData.reduce((sum, item) => sum + item.loc, 0);

    const getColor = (complexity: number) => {
        if (complexity > 20) return 'bg-red-500/70';
        if (complexity > 10) return 'bg-yellow-500/70';
        return 'bg-cyan-500/70';
    };

    return (
        <div className="h-full flex flex-wrap content-start overflow-hidden rounded-md border border-gray-600/50">
            {sortedData.map(item => (
                <div
                    key={item.id}
                    className={`border-r border-b border-gray-900/50 ${getColor(item.complexity)}`}
                    style={{
                        width: `${Math.max(5, (item.loc / totalLoc) * 100)}%`,
                        height: `${Math.max(5, (item.loc / totalLoc) * 100)}%`,
                    }}
                    title={`${item.path} - LOC: ${item.loc}, Complexity: ${item.complexity}`}
                />
            ))}
        </div>
    );
};


const CodebaseCard: React.FC<CodebaseCardProps> = ({ project, onSelect }) => {
  return (
    <div 
        className="bg-gray-800/50 border border-gray-700 rounded-lg p-5 hover:bg-gray-700/50 hover:border-cyan-500 transition-all duration-300 cursor-pointer flex flex-col justify-between"
        onClick={() => onSelect(project.id)}
    >
        <div className="flex gap-4">
            <div className="w-24 h-24 flex-shrink-0">
                <ComplexityMiniMap data={project.previewData} />
            </div>
            <div className="flex-grow">
                <h3 className="text-xl font-bold text-white mb-1">{project.name}</h3>
                <p className="text-gray-400 text-sm mb-3 line-clamp-2">{project.description}</p>
            </div>
        </div>

        <div className="mt-4 flex justify-between items-center text-xs text-gray-500 border-t border-gray-700 pt-3">
            <div className="flex gap-4">
              <span><strong className="text-gray-300">{project.stats.files}</strong> files</span>
              <span><strong className="text-gray-300">{project.stats.loc.toLocaleString()}</strong> LOC</span>
              <span><strong className="text-gray-300">{project.stats.complexity}</strong> complexity</span>
            </div>
            <span>Last analyzed: {project.lastAnalyzed}</span>
        </div>
    </div>
  );
};

export default CodebaseCard;
