import React, { useEffect } from 'react';
import { ChevronDown, Building2, Lock } from 'lucide-react';
import { useProject } from '../../context/ProjectContext';
import { IMAGES } from '../../constants';
import {
    getAvailableOrientations,
    getAvailableHomeTypes,
    isOrientationAvailable
} from '../../config/filterDependencies';
import { Check, Sun, Sunset, Maximize2 } from 'lucide-react';

const SIZES = ['1980 sq.ft', '2210 sq.ft', '2220 sq.ft'];

export const StepHomeType = () => {
    const { project, updateProjectField } = useProject();

    // Get available options based on current selections
    const availableOrientations = getAvailableOrientations(project.areaRange);
    const availableHomeTypes = getAvailableHomeTypes(project.areaRange, project.orientation);

    // Auto-select orientation if only one is available
    useEffect(() => {
        if (project.areaRange && availableOrientations.length === 1) {
            if (project.orientation !== availableOrientations[0]) {
                updateProjectField('orientation', availableOrientations[0]);
            }
        }
    }, [project.areaRange, availableOrientations]);

    // Reset orientation if current selection is not available for new size
    useEffect(() => {
        if (project.orientation && !availableOrientations.includes(project.orientation)) {
            updateProjectField('orientation', availableOrientations[0] || null);
        }
    }, [project.areaRange]);

    // Reset homeType if current selection is not available
    useEffect(() => {
        if (project.homeType && !availableHomeTypes.includes(project.homeType)) {
            updateProjectField('homeType', availableHomeTypes[0] || null);
        }
    }, [project.areaRange, project.orientation]);

    // Default to first available homeType if not set
    useEffect(() => {
        if (!project.homeType && availableHomeTypes.length > 0) {
            updateProjectField('homeType', availableHomeTypes[0]);
        }
    }, [availableHomeTypes]);

    const handleSizeSelect = (size: string) => {
        updateProjectField('areaRange', size);
        // Orientation and homeType will be auto-adjusted by useEffect hooks
    };

    const handleOrientationSelect = (orientation: 'East Facing' | 'West Facing') => {
        if (!isOrientationAvailable(project.areaRange, orientation)) {
            return; // Don't allow selecting unavailable option
        }
        updateProjectField('orientation', orientation);
    };

    const orientationOptions = [
        { id: 'East Facing' as const, label: 'East' },
        { id: 'West Facing' as const, label: 'West' }
    ];

    return (
        <div className="flex flex-col w-full h-full text-white">
            {/* Header - Centered at Top */}
            <div className="text-center pt-2 pb-8">
                <h1 className="text-4xl md:text-5xl font-light tracking-tight text-white mb-2">
                    ASBL Spectra
                </h1>
                <p className="text-[10px] md:text-xs font-medium tracking-[0.2em] text-gray-200 uppercase">
                    Financial District
                </p>
            </div>

            {/* Main Content Split */}
            <div className="flex flex-col lg:flex-row gap-6 lg:gap-12 px-0 lg:px-12 flex-1 pb-8">
                {/* Visual Side (Image) */}
                <div className="relative w-full lg:w-[65%] rounded-2xl overflow-hidden">
                    <picture>
                        <source media="(min-width: 1024px)" srcSet="/asbl-large.jpg" />
                        <source media="(min-width: 640px)" srcSet="/asbl-medium.jpg" />
                        <img
                            src="/asbl-small.jpg"
                            alt="ASBL Spectra"
                            className="w-full h-full object-cover object-bottom"
                        />
                    </picture>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Controls Side (Filters) */}
                <div className="flex-1 flex flex-col justify-center w-full lg:w-[65%]">
                    <div className="space-y-3 w-full">

                        {/* Area Selection Card */}
                        <div className="bg-[#111] p-5 rounded-2xl border border-white/5">
                            <h3 className="text-lg font-semibold mb-3 tracking-wide text-white">Area</h3>
                            <div className="flex gap-3">
                                {SIZES.map((size) => {
                                    const isSelected = project.areaRange === size;
                                    const displaySize = size.replace(' sq.ft', ' sft');

                                    return (
                                        <button
                                            key={size}
                                            onClick={() => handleSizeSelect(size)}
                                            className={`
                                                flex-1 flex-nowrap py-2.5 px-2 rounded-lg text-sm font-medium transition-all duration-200
                                                ${isSelected
                                                    ? 'bg-white text-black shadow-sm'
                                                    : 'bg-transparent text-gray-400 border border-white/10 hover:border-white/30 hover:text-white'
                                                }
                                            `}
                                        >
                                            {displaySize}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Facing Selection Card */}
                        <div className="bg-[#111] p-5 rounded-2xl border border-white/5">
                            <h3 className="text-lg font-semibold mb-3 tracking-wide text-white">Facing</h3>
                            <div className="flex gap-3">
                                {orientationOptions.map((opt) => {
                                    const isSelected = project.orientation === opt.id;
                                    const isAvailable = availableOrientations.includes(opt.id);

                                    return (
                                        <button
                                            key={opt.id}
                                            onClick={() => handleOrientationSelect(opt.id)}
                                            disabled={!isAvailable}
                                            className={`
                                                flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all duration-200
                                                ${!isAvailable
                                                    ? 'opacity-30 cursor-not-allowed border border-white/10 text-gray-500'
                                                    : isSelected
                                                        ? 'bg-white text-black shadow-sm'
                                                        : 'bg-transparent text-gray-400 border border-white/10 hover:border-white/30 hover:text-white'
                                                }
                                            `}
                                        >
                                            {opt.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Type Selection Card */}
                        <div className="bg-[#111] p-5 rounded-2xl border border-white/5">
                            <h3 className="text-lg font-semibold mb-3 tracking-wide text-white">Type</h3>
                            <div className="grid grid-cols-2 gap-3">
                                {availableHomeTypes.length === 0 ? (
                                    <div className="col-span-2 w-full py-3 px-4 rounded-lg bg-white/5 border border-white/10 text-gray-500 text-sm text-center">
                                        Select area & facing first
                                    </div>
                                ) : (
                                    availableHomeTypes.map((type) => {
                                        const isSelected = project.homeType === type;
                                        return (
                                            <button
                                                key={type}
                                                onClick={() => updateProjectField('homeType', type)}
                                                className={`
                                                    w-full py-2.5 text-nowrap px-4 rounded-lg text-sm font-medium transition-all duration-200
                                                    ${isSelected
                                                        ? 'bg-white text-black border border-white/10 hover:border-white/30'
                                                        : 'bg-transparent text-gray-400 border border-white/10 hover:border-white/30 hover:text-white'
                                                    }
                                                `}
                                            >
                                                {type}
                                            </button>
                                        );
                                    })
                                )}
                            </div>
                        </div>

                        <div className="pt-2 px-1">
                            <p className="text-[10px] text-gray-300 leading-relaxed font-light">
                                We use your unit type, size, and orientation to recommend the perfect layouts and vastu-compliant designs specifically optimized for ASBL Spectra apartments.
                            </p>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}
