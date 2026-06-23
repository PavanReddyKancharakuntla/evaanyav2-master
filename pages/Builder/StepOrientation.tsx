import React from 'react';
import { useProject } from '../../context/ProjectContext';
import { Check, Sun, Sunset } from 'lucide-react';

export const StepOrientation = () => {
  const { project, updateProjectField } = useProject();

  const options = [
    { id: 'East Facing', icon: Sun },
    { id: 'West Facing', icon: Sunset }
  ];

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4 text-ink flex items-center gap-2">
        Select Orientation
      </h3>
      <div className="grid grid-cols-2 gap-3">
        {options.map((opt) => {
          const isSelected = project.orientation === opt.id;
          const Icon = opt.icon;
          return (
            <div
              key={opt.id}
              onClick={() => updateProjectField('orientation', opt.id as any)}
              className={`
                  relative cursor-pointer rounded-xl border-2 p-4 flex flex-col items-center justify-center text-center gap-2 transition-all duration-200
                  ${isSelected ? 'border-ink bg-ink/5' : 'border-gray-100 hover:border-gray-200 bg-gray-50'}
                `}
            >
              <div className={`p-2 rounded-full ${isSelected ? 'bg-ink text-white' : 'bg-white text-gray-400'}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className={`font-medium ${isSelected ? 'text-ink' : 'text-gray-500'}`}>{opt.id}</span>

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
