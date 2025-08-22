
import { Codebase, CodebaseDetails, AnalysisReport, NodeType, DesignAsset } from '../types';
import { generateCodebaseSummary } from './geminiService';

// --- MOCK DATABASE ---
let codebases: Codebase[] = [
  {
    id: 'cb_1',
    name: 'Monolith UI Project',
    description: 'A large-scale legacy frontend application built with React and various state management libraries. Contains a mix of old class components and modern hooks.',
    lastAnalyzed: '3 days ago',
    stats: { files: 125, loc: 28400, complexity: 1843 },
    previewData: {
      complexityHeatmap: [
        { id: 'src/components/GodComponent.tsx', path: 'src/components/GodComponent.tsx', loc: 1200, complexity: 95 },
        { id: 'src/utils/mega-parser.js', path: 'src/utils/mega-parser.js', loc: 850, complexity: 62 },
        { id: 'src/state/reducers.js', path: 'src/state/reducers.js', loc: 980, complexity: 45 },
        { id: 'src/App.tsx', path: 'src/App.tsx', loc: 400, complexity: 25 },
        { id: 'src/components/Button.tsx', path: 'src/components/Button.tsx', loc: 150, complexity: 5 },
      ],
    },
  },
   {
    id: 'cb_2',
    name: 'Microservice API - Auth',
    description: 'A NodeJS and Express based microservice responsible for user authentication and authorization.',
    lastAnalyzed: 'Never',
    stats: { files: 32, loc: 4100, complexity: 270 },
    previewData: {
      complexityHeatmap: [
        { id: 'src/auth/jwt-handler.js', path: 'src/auth/jwt-handler.js', loc: 350, complexity: 28 },
        { id: 'src/routes/auth.js', path: 'src/routes/auth.js', loc: 280, complexity: 18 },
        { id: 'src/models/User.js', path: 'src/models/User.js', loc: 150, complexity: 4 },
      ]
    }
  },
];

let analysisReports: AnalysisReport[] = [];

const mockDelay = (ms: number) => new Promise(res => setTimeout(res, ms));

// --- API FUNCTIONS ---

export const getCodebases = async (): Promise<Codebase[]> => {
  await mockDelay(500);
  return [...codebases].sort((a,b) => new Date(b.lastAnalyzed).getTime() - new Date(a.lastAnalyzed).getTime());
};

export const getCodebaseDetails = async (codebaseId: string): Promise<CodebaseDetails> => {
  await mockDelay(500);
  const codebase = codebases.find(p => p.id === codebaseId);
  if (!codebase) throw new Error('Codebase not found');
  
  const report = analysisReports.find(r => r.codebaseId === codebaseId) || null;
  
  return {
    ...codebase,
    report,
  };
};

const generateMockAnalysis = (codebase: Codebase): Omit<AnalysisReport, 'summary' | 'codebaseId'> => {
    // This is a mock generation
    const nodes = [
        { id: 'src', name: 'src', type: NodeType.DIRECTORY },
        { id: 'src/components', name: 'components', type: NodeType.DIRECTORY },
        { id: 'src/utils', name: 'utils', type: NodeType.DIRECTORY },
        { id: 'src/App.tsx', name: 'App.tsx', type: NodeType.FILE },
        { id: 'src/components/Button.tsx', name: 'Button.tsx', type: NodeType.FILE },
        { id: 'src/components/GodComponent.tsx', name: 'GodComponent.tsx', type: NodeType.FILE },
        { id: 'src/utils/api.js', name: 'api.js', type: NodeType.FILE },
        { id: 'src/utils/mega-parser.js', name: 'mega-parser.js', type: NodeType.FILE },
    ];
    const links = [
        { source: 'src/App.tsx', target: 'src/components' },
        { source: 'src/App.tsx', target: 'src/utils/api.js' },
        { source: 'src/components/GodComponent.tsx', target: 'src/utils/api.js' },
        { source: 'src/components/GodComponent.tsx', target: 'src/utils/mega-parser.js' },
        { source: 'src/components/GodComponent.tsx', target: 'src/components/Button.tsx' },
    ];
    const complexityReport = (codebase.previewData?.complexityHeatmap || []).concat([
        { id: 'src/utils/api.js', path: 'src/utils/api.js', loc: 250, complexity: 15 },
        { id: 'src/pages/Home.js', path: 'src/pages/Home.js', loc: 300, complexity: 22 },
    ]);
    return {
        dependencyMap: { nodes, links },
        complexityReport,
    };
};

export const analyzeCodebase = async (codebaseId: string): Promise<CodebaseDetails> => {
    const codebase = codebases.find(p => p.id === codebaseId);
    if (!codebase) throw new Error('Codebase not found');

    await mockDelay(3000); // Simulate long analysis process

    const analysisData = generateMockAnalysis(codebase);
    const summary = await generateCodebaseSummary(codebase, analysisData);

    const newReport: AnalysisReport = {
        codebaseId,
        summary,
        ...analysisData,
    };

    // Remove old report if it exists
    analysisReports = analysisReports.filter(r => r.codebaseId !== codebaseId);
    analysisReports.push(newReport);
    
    // Update codebase stats
    const cbIndex = codebases.findIndex(c => c.id === codebaseId);
    if(cbIndex !== -1) {
        codebases[cbIndex].lastAnalyzed = "Just now";
    }

    return {
        ...codebase,
        report: newReport,
    };
};

export const getVisualForgeAnalysis = async (asset: DesignAsset, prompt: string): Promise<string> => {
    await mockDelay(1500);
    if (prompt.toLowerCase().includes('material')) {
        return "Based on the visual analysis, the primary material appears to be brushed aluminum for the main body, with high-density polymer for the handle and connection points. The fasteners look like standard stainless steel hex bolts.";
    }
    if (prompt.toLowerCase().includes('stress')) {
        return "The most likely stress points are the joints connecting the main arms to the central hub. Reinforcement in these areas would be critical for durability under load. The thinness of the primary plate could also be a concern for torsional flexing.";
    }
    if (prompt.toLowerCase().includes('component')) {
        return "The assembly consists of three main components: a central mounting hub, two articulated arms, and a device clamp. There are approximately 12 fasteners visible, suggesting a modular design for easy assembly and repair.";
    }
    return "I can analyze this visualization for material properties, potential stress points, or main components. What would you like to know?";
};
