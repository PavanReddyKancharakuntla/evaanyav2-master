import React, { useEffect } from 'react';
import { useProject } from '../../context/ProjectContext';
import { Check } from 'lucide-react';

export const StepBudget = () => {
  const { project, updateProjectField } = useProject();

  const budgets = [
    {
      title: 'ELEMENT',
      label: 'From 9 Lakhs',
      minBudget: 900000,
      maxBudget: 1400000,
      image: '/element-budget.png'
    },
    {
      title: 'SIGNATURE',
      label: 'From 14 Lakhs',
      minBudget: 1400000,
      maxBudget: 1800000,
      image: '/signature-budget.png'
    },
    {
      title: 'BESPOKE',
      label: 'From 18 Lakhs',
      minBudget: 1800000,
      maxBudget: Infinity,
      image: '/bespoke-budget.png'
    },
  ];

  // Default selection if none
  useEffect(() => {
    if (!project.userBudgetLimit && budgets.length > 0) {
      updateProjectField('userBudgetLimit', budgets[0].minBudget);
      updateProjectField('userBudgetMax', budgets[0].maxBudget);
    }
  }, []);

  return (
    <div className="flex flex-col w-full h-full text-white animate-in fade-in duration-500">
      {/* Header */}
      <div className="text-center pt-2 pb-8 space-y-3">
        <h1 className="text-4xl md:text-5xl font-light tracking-tight text-white mb-2">
          Select your budget
        </h1>
        <p className="text-xs md:text-sm text-gray-200 font-light max-w-2xl mx-auto leading-relaxed">
          Helping us understand your budget allows us to recommend materials and finishes that align with your financial comfort while maximizing value.
        </p>
      </div>

      {/* Cards Grid */}
      <div className="flex-1 px-0 lg:px-4 pb-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
          {budgets.map((opt) => {
            const isSelected = project.userBudgetLimit === opt.minBudget;

            return (
              <div
                key={opt.title}
                onClick={() => {
                  updateProjectField('userBudgetLimit', opt.minBudget);
                  updateProjectField('userBudgetMax', opt.maxBudget);
                }}
                className={`
                  relative group cursor-pointer rounded-2xl overflow-hidden md:border transition-all duration-300
                  ${isSelected
                    ? 'md:border-white md:ring-1 md:ring-white shadow-2xl md:scale-[1.02]'
                    : 'md:border-white/10 md:hover:border-white/30'
                  }
                `}
                style={{
                  minHeight: '345px'
                }}
              >
                {/* Background Image */}
                <img
                  src={opt.image}
                  alt={opt.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

                {/* Gradient Mask */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: 'linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.4) 100%)'
                  }}
                />

                {/* Content Overlay */}
                <div className="absolute bottom-0 left-0 w-full p-6 lg:p-8 flex flex-col justify-end h-full">
                  <div className="space-y-1">
                    <h3 className="text-2xl lg:text-3xl font-medium tracking-wider text-white uppercase">
                      {opt.title}
                    </h3>
                    <p className="text-lg lg:text-xl font-light text-gray-200">
                      {opt.label}
                    </p>
                  </div>
                </div>

                {/* Selection Indicator */}
                <div className={`
                    absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center 
                    transition-all duration-300 backdrop-blur-md
                    ${isSelected
                    ? 'bg-white text-black opacity-100 scale-100'
                    : 'bg-black/30 text-white/50 opacity-0 group-hover:opacity-100'
                  }
                `}>
                  <Check className="w-4 h-4" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
