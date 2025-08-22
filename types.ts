
export enum NodeType {
  DIRECTORY = 'DIRECTORY',
  FILE = 'FILE',
}

export interface Codebase {
  id: string;
  name: string;
  description: string;
  lastAnalyzed: string;
  stats: {
    files: number;
    loc: number;
    complexity: number;
  };
  previewData?: {
    complexityHeatmap: ComplexityNode[];
  };
}

export interface ComplexityNode {
    id: string;
    path: string;
    loc: number;
    complexity: number;
}

export interface DependencyNode {
    id: string; // usually path
    name: string;
    type: NodeType;
}

export interface DependencyLink {
    source: string; // id of source node
    target: string; // id of target node
}

export interface AnalysisReport {
  codebaseId: string;
  summary: string;
  dependencyMap: {
    nodes: DependencyNode[];
    links: DependencyLink[];
  };
  complexityReport: ComplexityNode[];
}

export interface CodebaseDetails extends Codebase {
  report: AnalysisReport | null;
}

export enum AssetType {
    D3_MODEL_GLB = 'D3_MODEL_GLB',
    RENDER_IMAGE_JPEG = 'RENDER_IMAGE_JPEG',
    BOM_CSV = 'BOM_CSV',
    CUT_LIST_CSV = 'CUT_LIST_CSV',
    ASSEMBLY_DRAWING_PDF = 'ASSEMBLY_DRAWING_PDF',
}

export interface DesignAsset {
  id: string;
  assetType: AssetType;
  assetUrl: string;
  metadata?: {
    name?: string;
  };
}

export interface AnalysisMessage {
  sender: 'user' | 'ai';
  text: string;
}
