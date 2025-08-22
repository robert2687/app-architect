
import React from 'react';
import { DesignAsset, AssetType } from '../types';
import { ICONS } from '../constants';
import Icon from './Icon';

interface AssetCardProps {
  asset: DesignAsset;
  onSelect: (asset: DesignAsset) => void;
}

const getAssetIcon = (type: AssetType) => {
    switch (type) {
        case AssetType.D3_MODEL_GLB:
            return ICONS.logo;
        case AssetType.RENDER_IMAGE_JPEG:
            return ICONS.image;
        default:
            return ICONS.file;
    }
}

const getAssetLabel = (type: AssetType, name?: string) => {
    if (name) return name;
    switch (type) {
        case AssetType.D3_MODEL_GLB: return '3D Model (GLB)';
        case AssetType.RENDER_IMAGE_JPEG: return 'Render (JPEG)';
        case AssetType.BOM_CSV: return 'Bill of Materials (CSV)';
        case AssetType.CUT_LIST_CSV: return 'Cut List (CSV)';
        case AssetType.ASSEMBLY_DRAWING_PDF: return 'Assembly Drawing (PDF)';
        default: return 'Design Asset';
    }
}

const AssetCard: React.FC<AssetCardProps> = ({ asset, onSelect }) => {
  const isImage = asset.assetType === AssetType.RENDER_IMAGE_JPEG;
  
  return (
    <div 
        className="group relative overflow-hidden rounded-lg bg-gray-800 border border-gray-700 aspect-w-16 aspect-h-9"
        onClick={() => isImage && onSelect(asset)}
    >
      {isImage ? (
        <img src={asset.assetUrl} alt={getAssetLabel(asset.assetType, asset.metadata?.name)} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 cursor-pointer" />
      ) : (
        <div className="flex flex-col items-center justify-center p-4 h-full">
            <Icon className="w-12 h-12 text-gray-500">{getAssetIcon(asset.assetType)}</Icon>
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-4">
        <div className="flex items-center gap-2">
            <Icon className="w-4 h-4 text-white">{getAssetIcon(asset.assetType)}</Icon>
            <h4 className="font-semibold text-white text-sm">{getAssetLabel(asset.assetType, asset.metadata?.name)}</h4>
        </div>
        <a 
          href={asset.assetUrl} 
          download 
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-orange-400 hover:text-orange-300 mt-1 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          Download
        </a>
      </div>
    </div>
  );
};

export default AssetCard;
