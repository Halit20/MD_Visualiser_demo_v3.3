import React, { useState } from 'react';
import { getHeatColor, getReliefColor } from '../utils';

interface BodyMapProps {
  data: Record<string, number>;
  mode?: 'intensity' | 'relief';
  view?: 'front' | 'back';
  className?: string;
  onRegionClick?: (regionId: string) => void;
  selectedRegion?: string | null;
  painType?: string;
}

export default function BodyMap({ data, mode = 'intensity', view = 'front', className, onRegionClick, selectedRegion, painType }: BodyMapProps) {
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);

  const frontRegions = [
    { id: 'head_frontal', label: 'Upper Head', d: "M 50 6 C 57 6, 61 12, 61 21 L 39 21 C 39 12, 43 6, 50 6 Z" },
    { id: 'face', label: 'Face', d: "M 39 21 L 61 21 C 61 31, 56 37, 50 37 C 44 37, 39 31, 39 21 Z" },
    { id: 'neck_anterior', label: 'Neck', d: "M 44 37 L 56 37 C 57 41, 58 43, 59 45 L 41 45 C 42 43, 43 41, 44 37 Z" },
    { id: 'chest', label: 'Chest', d: "M 41 45 L 59 45 C 68 45, 73 49, 73 57 L 73 69 L 27 69 L 27 57 C 27 49, 32 45, 41 45 Z" },
    { id: 'abdomen_upper', label: 'Upper Abdomen', d: "M 27 69 L 73 69 L 72 83 L 28 83 Z" },
    { id: 'abdomen_lower', label: 'Lower Abdomen', d: "M 28 83 L 72 83 L 70 98 L 30 98 Z" },
    { id: 'pelvis', label: 'Pelvis', d: "M 30 98 L 70 98 L 68 113 C 65 123, 56 123, 50 123 C 44 123, 35 123, 32 113 Z" },
    { id: 'right_upper_arm', label: 'Right Upper Arm', d: "M 27 49 C 20 49, 16 53, 14 63 L 12 83 L 25.5 83 L 27 63 Z" },
    { id: 'right_forearm', label: 'Right Forearm', d: "M 12 83 L 10.5 98 L 24.5 98 L 25.5 83 Z" },
    { id: 'right_hand', label: 'Right Hand', d: "M 10.5 98 L 10 103 C 8 113, 13 117, 16 117 C 20 117, 22 113, 23 103 L 24.5 98 Z" },
    { id: 'left_upper_arm', label: 'Left Upper Arm', d: "M 73 49 C 80 49, 84 53, 86 63 L 88 83 L 74.5 83 L 73 63 Z" },
    { id: 'left_forearm', label: 'Left Forearm', d: "M 88 83 L 89.5 98 L 75.5 98 L 74.5 83 Z" },
    { id: 'left_hand', label: 'Left Hand', d: "M 89.5 98 L 90 103 C 92 113, 87 117, 84 117 C 80 117, 78 113, 77 103 L 75.5 98 Z" },
    { id: 'right_thigh', label: 'Right Thigh', d: "M 32 113 L 49 113 L 47.5 148 L 32 148 Z" },
    { id: 'right_knee', label: 'Right Knee', d: "M 32 148 L 47.5 148 L 47 156 L 32 156 Z" },
    { id: 'right_lower_leg', label: 'Right Lower Leg', d: "M 32 156 L 47 156 L 46.2 176 L 31.5 176 Z" },
    { id: 'right_foot', label: 'Right Foot', d: "M 31.5 176 L 46.2 176 L 46 183 C 45 193, 39 193, 36 193 C 33 193, 30 188, 32 183 Z" },
    { id: 'left_thigh', label: 'Left Thigh', d: "M 51 113 L 68 113 L 68 148 L 52.5 148 Z" },
    { id: 'left_knee', label: 'Left Knee', d: "M 52.5 148 L 68 148 L 68 156 L 53 156 Z" },
    { id: 'left_lower_leg', label: 'Left Lower Leg', d: "M 53 156 L 68 156 L 68 176 L 53.8 176 Z" },
    { id: 'left_foot', label: 'Left Foot', d: "M 53.8 176 L 68 176 L 68 183 C 70 188, 68 193, 64 193 C 61 193, 55 193, 54 183 Z" }
  ];

  const backRegions = [
    { id: 'head_occipital', label: 'Occipital Head', d: "M 50 6 C 57 6, 61 12, 61 21 L 39 21 C 39 12, 43 6, 50 6 Z" },
    { id: 'neck_posterior', label: 'Posterior Neck', d: "M 44 37 L 56 37 C 57 41, 58 43, 59 45 L 41 45 C 42 43, 43 41, 44 37 Z" },
    { id: 'upper_back', label: 'Upper Back', d: "M 41 45 L 59 45 C 68 45, 73 49, 73 57 L 73 69 L 27 69 L 27 57 C 27 49, 32 45, 41 45 Z" },
    { id: 'lower_back', label: 'Lower Back', d: "M 27 69 L 73 69 L 72 83 L 28 83 Z" },
    { id: 'sacral', label: 'Sacral Region', d: "M 28 83 L 72 83 L 70 98 L 30 98 Z" },
    { id: 'gluteal', label: 'Gluteal Region', d: "M 30 98 L 70 98 L 68 113 C 65 123, 56 123, 50 123 C 44 123, 35 123, 32 113 Z" },
    { id: 'left_upper_arm_back', label: 'Left Upper Arm', d: "M 27 49 C 20 49, 16 53, 14 63 L 12 83 L 25.5 83 L 27 63 Z" },
    { id: 'left_forearm_back', label: 'Left Forearm', d: "M 12 83 L 10.5 98 L 24.5 98 L 25.5 83 Z" },
    { id: 'left_hand_back', label: 'Left Hand', d: "M 10.5 98 L 10 103 C 8 113, 13 117, 16 117 C 20 117, 22 113, 23 103 L 24.5 98 Z" },
    { id: 'right_upper_arm_back', label: 'Right Upper Arm', d: "M 73 49 C 80 49, 84 53, 86 63 L 88 83 L 74.5 83 L 73 63 Z" },
    { id: 'right_forearm_back', label: 'Right Forearm', d: "M 88 83 L 89.5 98 L 75.5 98 L 74.5 83 Z" },
    { id: 'right_hand_back', label: 'Right Hand', d: "M 89.5 98 L 90 103 C 92 113, 87 117, 84 117 C 80 117, 78 113, 77 103 L 75.5 98 Z" },
    { id: 'left_thigh_back', label: 'Left Thigh', d: "M 32 113 L 49 113 L 47.5 148 L 32 148 Z" },
    { id: 'left_knee_back', label: 'Left Knee', d: "M 32 148 L 47.5 148 L 47 156 L 32 156 Z" },
    { id: 'left_lower_leg_back', label: 'Left Lower Leg', d: "M 32 156 L 47 156 L 46.2 176 L 31.5 176 Z" },
    { id: 'left_foot_back', label: 'Left Foot', d: "M 31.5 176 L 46.2 176 L 46 183 C 45 193, 39 193, 36 193 C 33 193, 30 188, 32 183 Z" },
    { id: 'right_thigh_back', label: 'Right Thigh', d: "M 51 113 L 68 113 L 68 148 L 52.5 148 Z" },
    { id: 'right_knee_back', label: 'Right Knee', d: "M 52.5 148 L 68 148 L 68 156 L 53 156 Z" },
    { id: 'right_lower_leg_back', label: 'Right Lower Leg', d: "M 53 156 L 68 156 L 68 176 L 53.8 176 Z" },
    { id: 'right_foot_back', label: 'Right Foot', d: "M 53.8 176 L 68 176 L 68 183 C 70 188, 68 193, 64 193 C 61 193, 55 193, 54 183 Z" }
  ];

  const regions = view === 'front' ? frontRegions : backRegions;

  // Map detailed regions to SVG regions
  const regionMapping: Record<string, string[]> = {
    'head_frontal': ['head', 'head_frontal', 'cranial'],
    'face': ['face', 'head'],
    'neck_anterior': ['neck', 'cervical'],
    'chest': ['chest', 'thoracic', 'thoracic_left', 'thoracic_right'],
    'abdomen_upper': ['abdomen_upper', 'stomach', 'torso'],
    'abdomen_lower': ['abdomen_lower', 'torso'],
    'pelvis': ['pelvis', 'sacral', 'torso'],
    'left_upper_arm': ['left_arm', 'left_upper_arm'],
    'left_forearm': ['left_arm', 'left_forearm'],
    'left_hand': ['left_arm', 'left_hand'],
    'right_upper_arm': ['right_arm', 'right_upper_arm'],
    'right_forearm': ['right_arm', 'right_forearm'],
    'right_hand': ['right_arm', 'right_hand'],
    'left_thigh': ['left_leg', 'left_thigh'],
    'left_knee': ['left_leg', 'left_knee'],
    'left_lower_leg': ['left_leg', 'left_lower_leg'],
    'left_foot': ['left_leg', 'left_foot'],
    'right_thigh': ['right_leg', 'right_thigh'],
    'right_knee': ['right_leg', 'right_knee'],
    'right_lower_leg': ['right_leg', 'right_lower_leg'],
    'right_foot': ['right_leg', 'right_foot'],
    
    // Back mappings
    'head_occipital': ['head', 'head_occipital', 'cranial'],
    'neck_posterior': ['neck', 'cervical', 'neck_posterior'],
    'upper_back': ['upper_back', 'thoracic', 'chest'],
    'lower_back': ['lower_back', 'lumbar', 'torso'],
    'sacral': ['sacral', 'pelvis', 'torso'],
    'gluteal': ['gluteal', 'pelvis'],
    'left_upper_arm_back': ['left_arm', 'left_upper_arm'],
    'left_forearm_back': ['left_arm', 'left_forearm'],
    'left_hand_back': ['left_arm', 'left_hand'],
    'right_upper_arm_back': ['right_arm', 'right_upper_arm'],
    'right_forearm_back': ['right_arm', 'right_forearm'],
    'right_hand_back': ['right_arm', 'right_hand'],
    'left_thigh_back': ['left_leg', 'left_thigh'],
    'left_knee_back': ['left_leg', 'left_knee'],
    'left_lower_leg_back': ['left_leg', 'left_lower_leg'],
    'left_foot_back': ['left_leg', 'left_foot'],
    'right_thigh_back': ['right_leg', 'right_thigh'],
    'right_knee_back': ['right_leg', 'right_knee'],
    'right_lower_leg_back': ['right_leg', 'right_lower_leg'],
    'right_foot_back': ['right_leg', 'right_foot'],
  };

  const getMappedValue = (svgRegionId: string) => {
    const mappedKeys = regionMapping[svgRegionId] || [svgRegionId];
    let maxVal = 0;
    let isNegative = false;
    let hasValue = false;
    
    for (const key of mappedKeys) {
      if (data[key] !== undefined) {
        hasValue = true;
        if (mode === 'relief') {
          // For relief, we might have negative or positive. Let's take the most extreme value.
          if (Math.abs(data[key]) > Math.abs(maxVal)) {
            maxVal = data[key];
          }
        } else {
          if (data[key] > maxVal) {
            maxVal = data[key];
          }
        }
      }
    }
    return hasValue ? maxVal : 0;
  };

  const getActiveMappedKeys = (svgRegionId: string) => {
    const mappedKeys = regionMapping[svgRegionId] || [svgRegionId];
    return mappedKeys.filter(key => data[key] !== undefined && data[key] !== 0);
  };

  // Pain type styling
  const getPainTypeFilter = () => {
    if (mode === 'relief') return 'none';
    if (painType === 'neuropathic') return 'hue-rotate(180deg) saturate(1.5)'; // Cooler teal/blue
    if (painType === 'inflammatory') return 'saturate(1.5) contrast(1.2)'; // Warmer red/orange
    if (painType === 'musculoskeletal') return 'sepia(0.2) saturate(1.2)'; // Neutral warm
    return 'none';
  };

  return (
    <div className={`relative w-full max-w-md mx-auto aspect-[1/2] ${className}`}>
      <svg 
        viewBox="0 0 100 200" 
        className="w-full h-full drop-shadow-2xl"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Base body silhouette */}
        <g className="fill-[#F0EDE9] stroke-[#DCD6D1] stroke-[0.5]" strokeLinejoin="round" strokeLinecap="round">
          {regions.map(region => (
            <path key={`base-${region.id}`} d={region.d} />
          ))}
        </g>
        
        {/* Heatmap overlay */}
        <g 
          className="transition-all duration-500 ease-in-out mix-blend-multiply" 
          strokeLinejoin="round" 
          strokeLinecap="round"
          style={{ filter: getPainTypeFilter() }}
        >
          {regions.map(region => {
            const val = getMappedValue(region.id);
            const fill = mode === 'intensity' ? getHeatColor(val) : getReliefColor(val);
            const isHovered = hoveredRegion === region.id;
            const isSelected = selectedRegion === region.id || getActiveMappedKeys(region.id).includes(selectedRegion || '');
            
            return (
              <path 
                key={`heat-${region.id}`} 
                id={region.id}
                d={region.d} 
                fill={fill}
                className="transition-all duration-300 ease-in-out cursor-pointer"
                style={{ 
                  filter: val !== 0 ? `blur(${isHovered || isSelected ? 1.5 : 2.5}px)` : 'none',
                  opacity: val !== 0 ? (isHovered || isSelected ? 0.9 : 0.75) : 0,
                }}
                onMouseEnter={() => setHoveredRegion(region.id)}
                onMouseLeave={() => setHoveredRegion(null)}
                onClick={() => {
                  const activeKeys = getActiveMappedKeys(region.id);
                  if (activeKeys.length > 0) {
                    onRegionClick?.(activeKeys[0]);
                  } else {
                    onRegionClick?.(region.id);
                  }
                }}
              />
            );
          })}
        </g>
        
        {/* Outlines on top for definition and interaction */}
        <g className="fill-transparent stroke-[#DCD6D1] stroke-[0.5]" strokeLinejoin="round" strokeLinecap="round">
          {regions.map(region => {
            const isHovered = hoveredRegion === region.id;
            const isSelected = selectedRegion === region.id || getActiveMappedKeys(region.id).includes(selectedRegion || '');
            return (
              <path 
                key={`outline-${region.id}`} 
                d={region.d} 
                className="transition-all duration-200 cursor-pointer"
                stroke={isSelected ? '#EE7B12' : isHovered ? 'rgba(238, 123, 18, 0.5)' : 'rgba(220, 214, 209, 0.5)'}
                strokeWidth={isSelected ? 1.5 : 0.5}
                onMouseEnter={() => setHoveredRegion(region.id)}
                onMouseLeave={() => setHoveredRegion(null)}
                onClick={() => {
                  const activeKeys = getActiveMappedKeys(region.id);
                  if (activeKeys.length > 0) {
                    onRegionClick?.(activeKeys[0]);
                  } else {
                    onRegionClick?.(region.id);
                  }
                }}
              />
            );
          })}
        </g>
      </svg>

      {/* Tooltip */}
      {hoveredRegion && getActiveMappedKeys(hoveredRegion).length > 0 && (
        <div className="absolute top-4 right-4 instrument-panel px-3 py-2 pointer-events-none z-10 bg-white/90 backdrop-blur-sm border border-[#ECE7E3] shadow-sm rounded-lg">
          {getActiveMappedKeys(hoveredRegion).map(key => (
            <div key={key} className="mb-2 last:mb-0">
              <div className="text-[10px] font-semibold text-[#666666] uppercase tracking-wider mb-1">{key.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}</div>
              <div className="text-lg font-mono font-medium text-[#1F1F1F]">
                {mode === 'intensity' ? (data[key] || 0) : (data[key] > 0 ? '+' : '') + (data[key] || 0)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
