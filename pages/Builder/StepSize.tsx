import React from 'react';
import { useProject } from '../../context/ProjectContext';
import { Check, Maximize2 } from 'lucide-react';
import { StepOrientation } from './StepOrientation';

export const StepSize = () => {
  const { project, updateProjectField } = useProject();

  const sizes = [
    '1980 sq.ft',
    '2210 sq.ft',
    '2220 sq.ft',
  ];

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4 text-ink flex items-center gap-2">
        Select Space Size
      </h3>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {sizes.map((size) => {
          const isSelected = project.areaRange === size;
          return (
            <div
              key={size}
              onClick={() => updateProjectField('areaRange', size)}
              className={`
                  relative cursor-pointer rounded-xl border-2 p-4 flex flex-col items-center justify-center text-center gap-2 transition-all duration-200
                  ${isSelected ? 'border-ink bg-ink/5' : 'border-gray-100 hover:border-gray-200 bg-gray-50'}
                `}
            >
              <div className={`p-2 rounded-full ${isSelected ? 'bg-ink text-white' : 'bg-white text-gray-400'}`}>
                <Maximize2 className="w-5 h-5" />
              </div>
              <span className={`font-medium ${isSelected ? 'text-ink' : 'text-gray-500'}`}>{size}</span>

              {isSelected && (
                <div className="absolute top-2 right-2 text-ink">
                  <Check className="w-3 h-3" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
