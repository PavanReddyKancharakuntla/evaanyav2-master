
import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Check, ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '../../components/UI/Button';
import { useProject } from '../../context/ProjectContext';

const STEPS = [
  // { id: 'property', label: 'PROPERTY' },
  { id: 'homeType', label: 'Home Type' },
  // { id: 'size', label: 'SPACE SIZE' },
  // { id: 'orientation', label: 'ORIENTATION' },
  { id: 'budget', label: 'BUDGET' },
];

export const BuilderLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { project } = useProject();

  const currentStepIndex = STEPS.findIndex(step => location.pathname.includes(step.id));
  const isHomeTypeStep = STEPS[currentStepIndex]?.id === 'homeType';

  // Logic to disable Next button if selection not made
  const canProceed = () => {
    if (currentStepIndex === 0) return !!project.areaRange && !!project.orientation && !!project.homeType;
    if (currentStepIndex === 1) return project.userBudgetLimit > 0;
    return false;
  };

  const handleNext = () => {
    if (currentStepIndex < STEPS.length - 1) {
      navigate(`/builder/${STEPS[currentStepIndex + 1].id}`);
    } else {
      navigate('/results');
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      navigate(`/builder/${STEPS[currentStepIndex - 1].id}`);
    } else {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-[#000000] flex flex-col">
      <div className="flex-1 container mx-auto px-6 py-8">

        {/* Progress Header
        <div className="flex items-center justify-center gap-4 mb-16 overflow-x-auto no-scrollbar pb-4">
          {STEPS.map((step, index) => {
            const isActive = index === currentStepIndex;
            const isCompleted = index < currentStepIndex;

            return (
              <div key={step.id} className="flex items-center shrink-0">
                <div className={`flex items-center gap-2 ${isActive || isCompleted ? 'opacity-100' : 'opacity-40'}`}>
                  <div className={`
                    w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all
                    ${isCompleted ? 'bg-success text-white' : isActive ? 'bg-white text-black' : 'bg-white/20 text-white'}
                  `}>
                    {isCompleted ? <Check className="w-4 h-4" /> : index + 1}
                  </div>
                  <span className="text-xs font-bold tracking-wider uppercase hidden sm:inline text-white">{step.label}</span>
                </div>
                {index !== STEPS.length - 1 && (
                  <div className="w-8 sm:w-12 h-[1px] bg-white/20 mx-2 sm:mx-4" />
                )}
              </div>
            );
          })}
        </div> */}

        {/* Content */}
        <div className={`flex flex-col min-h-[600px] transition-all duration-300 bg-black rounded-[32px] overflow-hidden`}>
          <Outlet />

          {/* Footer Actions */}
          <div className={`
            mt-auto flex justify-between items-center transition-colors duration-300 border-t border-white/10 px-0 py-8 lg:px-12
          `}>
            {/* Previous Button */}
            <button
              onClick={handleBack}
              disabled={isHomeTypeStep}
              className={`
                flex items-center gap-2 px-6 py-3 rounded-full border transition-all duration-200
                ${isHomeTypeStep ? 'cursor-not-allowed border-white/10 text-white/30 bg-white/5' : 'border-white/40 text-white/70 cursor-pointer bg-white/5'}
              `}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            {/* Next Button */}
            <button
              onClick={handleNext}
              className={`
                flex items-center gap-2 px-6 py-3 rounded-full border transition-all duration-200 border-white/10 cursor-pointer border-white/20 bg-white text-black
              `}
            >
              <span>{currentStepIndex === STEPS.length - 1 ? 'View Results' : 'Next'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
