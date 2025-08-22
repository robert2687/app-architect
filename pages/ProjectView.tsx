
import React, { useState, useEffect, useCallback } from 'react';
import { CodebaseDetails, AnalysisReport, DependencyNode, DependencyLink, ComplexityNode, NodeType } from '../types';
import { getCodebaseDetails, analyzeCodebase } from '../services/api';
import Spinner from '../components/Spinner';
import { ICONS } from '../constants';
import Icon from '../components/Icon';

// --- Reusable Analysis Widget ---
const AnalysisWidget: React.FC<{title: string, icon: React.ReactNode, children: React.ReactNode}> = ({ title, icon, children }) => (
    <div className="bg-gray-800/50 border border-gray-700 rounded-lg">
        <div className="flex items-center gap-3 p-4 border-b border-gray-700">
            <Icon className="text-cyan-400">{icon}</Icon>
            <h3 className="text-lg font-semibold text-white">{title}</h3>
        </div>
        <div className="p-4">{children}</div>
    </div>
);

// --- Complexity Heatmap Visualization ---
const ComplexityHeatmap: React.FC<{ data: ComplexityNode[] }> = ({ data }) => {
    const sortedData = [...data].sort((a, b) => b.loc - a.loc);
    const totalLoc = sortedData.reduce((sum, item) => sum + item.loc, 0);

    const getColor = (complexity: number) => {
        if (complexity > 50) return 'bg-red-500';
        if (complexity > 20) return 'bg-orange-500';
        if (complexity > 10) return 'bg-yellow-500';
        return 'bg-cyan-600';
    };

    return (
        <div className="w-full h-96 flex flex-wrap content-start overflow-hidden rounded-md bg-gray-900 p-1 gap-1">
            {sortedData.map(item => (
                 <div
                    key={item.id}
                    className={`flex items-center justify-center text-white text-xs p-1 ${getColor(item.complexity)}`}
                    style={{ flexBasis: `calc(${(item.loc / totalLoc) * 100}% - 4px)` }}
                    title={`${item.path} - LOC: ${item.loc}, Complexity: ${item.complexity}`}
                >
                   <span className="truncate">{item.path.split('/').pop()}</span>
                </div>
            ))}
        </div>
    );
};

// --- Dependency Map Visualization ---
const DependencyMap: React.FC<{ nodes: DependencyNode[], links: DependencyLink[] }> = ({ nodes, links }) => {
    // This is a simplified symbolic representation, not a true graph layout engine.
    return (
        <div className="relative w-full h-96 bg-gray-900 rounded-md p-4 overflow-auto">
            <svg width="100%" height="100%" className="absolute top-0 left-0">
                {links.map((link, i) => {
                    const sourceNode = nodes.find(n => n.id === link.source);
                    const targetNode = nodes.find(n => n.id === link.target);
                    if(!sourceNode || !targetNode) return null;
                    // Simple positioning for demo purposes
                    const sourcePos = { x: (sourceNode.id.length * 10) % 80 + 10, y: (sourceNode.id.length * 20) % 80 + 10 };
                    const targetPos = { x: (targetNode.id.length * 10) % 80 + 10, y: (targetNode.id.length * 30) % 80 + 10 };
                    return (
                       <line key={i} x1={`${sourcePos.x}%`} y1={`${sourcePos.y}%`} x2={`${targetPos.x}%`} y2={`${targetPos.y}%`} stroke="#4A5568" strokeWidth="1"/>
                    )
                })}
            </svg>
            {nodes.map(node => {
                 const pos = { x: (node.id.length * 10) % 80 + 10, y: (node.id.length * 20) % 80 + 10 };
                 const isDir = node.type === NodeType.DIRECTORY;
                 return (
                    <div 
                        key={node.id}
                        className={`absolute p-2 rounded-md text-xs text-white ${isDir ? 'bg-blue-800' : 'bg-cyan-800'} border ${isDir ? 'border-blue-500' : 'border-cyan-500'}`}
                        style={{ left: `${pos.x}%`, top: `${pos.y}%`, transform: 'translate(-50%, -50%)' }}
                        title={node.id}
                    >
                       {node.name}
                    </div>
                 )
            })}
        </div>
    )
}

// --- Main View ---
const CodebaseView: React.FC<{ projectId: string; onBackToDashboard: () => void; }> = ({ projectId, onBackToDashboard }) => {
  const [codebase, setCodebase] = useState<CodebaseDetails | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async (analyze = false) => {
    if (analyze) {
        setIsAnalyzing(true);
    }
    try {
      let data;
      if (analyze) {
        data = await analyzeCodebase(projectId);
      } else {
        data = await getCodebaseDetails(projectId);
      }
      setCodebase(data);
    } catch (error) {
      console.error("Failed to fetch codebase details", error);
    } finally {
      setIsLoading(false);
      setIsAnalyzing(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (isLoading) {
    return <div className="flex justify-center items-center h-96"><Spinner /></div>;
  }

  if (!codebase) {
    return <div className="text-center text-red-500">Failed to load codebase.</div>;
  }
  
  const report = codebase.report;

  return (
    <div className="max-w-7xl mx-auto">
      <button onClick={onBackToDashboard} className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 mb-6">
        {ICONS.arrowLeft}
        Back to Dashboard
      </button>

      <div className="mb-8 flex justify-between items-start">
        <div>
            <h1 className="text-4xl font-bold text-white">{codebase.name}</h1>
            <p className="text-gray-400 mt-2 max-w-2xl">{codebase.description}</p>
        </div>
         <button 
            onClick={() => fetchData(true)}
            disabled={isAnalyzing}
            className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"
        >
            <Icon className={isAnalyzing ? 'animate-spin': ''}>{isAnalyzing ? ICONS.loader : ICONS.cpu}</Icon>
            {isAnalyzing ? 'Analyzing...' : 'Analyze Codebase'}
         </button>
      </div>

      {report ? (
        <div className="space-y-6">
            <AnalysisWidget title="AI Summary" icon={ICONS.code}>
                <p className="text-gray-300 whitespace-pre-wrap">{report.summary}</p>
            </AnalysisWidget>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <AnalysisWidget title="Dependency Map" icon={ICONS.gitBranch}>
                    <DependencyMap nodes={report.dependencyMap.nodes} links={report.dependencyMap.links} />
                </AnalysisWidget>
                <AnalysisWidget title="Complexity Heatmap" icon={ICONS.alertCircle}>
                    <ComplexityHeatmap data={report.complexityReport} />
                </AnalysisWidget>
            </div>
        </div>
      ) : (
        <div className="text-center py-24 bg-gray-800/50 border border-dashed border-gray-700 rounded-lg">
            <Icon className="mx-auto h-12 w-12 text-gray-500">{ICONS.cpu}</Icon>
            <h3 className="mt-2 text-xl font-semibold text-white">Ready to Analyze</h3>
            <p className="mt-1 text-gray-400">Click "Analyze Codebase" to generate an architectural overview.</p>
        </div>
      )}
    </div>
  );
};

export default CodebaseView;
