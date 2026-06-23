import React from 'react';
import { useProject } from '../../context/ProjectContext';
import { IMAGES } from '../../constants';
import { Project } from '../../types';

interface PropertyCardProps {
  id: string;
  title: string;
  image: string;
  metadata: string[];
  description: string[];
  isSelected: boolean;
  onSelect: () => void;
}

const PropertyCard = ({ id, title, image, metadata, description, isSelected, onSelect }: PropertyCardProps) => {
  return (
    <div
      className="relative w-full aspect-[9/15] group cursor-pointer focus:outline-none"
      onClick={onSelect}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      {/* Backing Shape (Offset double outline) */}
      <div className={`absolute top-2 left-2 right-[-6px] bottom-[-6px] border border-gray-300 rounded-[2rem] -z-10 bg-white transition-all duration-300 ${isSelected ? 'border-gray-400 translate-x-2 translate-y-2' : ''}`} />

      {/* Main Card */}
      <div className={`
        relative h-full flex flex-col rounded-[2rem] overflow-hidden 
        border transition-all duration-300 shadow-sm group-hover:shadow-2xl group-hover:-translate-y-1
        ${isSelected ? 'border-gray-800 ring-2 ring-gray-800 ring-offset-2' : 'border-gray-200 bg-white'}
      `}>

        {/* Top Image Area (78%) */}
        <div className="h-[78%] w-full relative bg-gray-100">
          <img src={image} alt={title} className="w-full h-full object-cover" />
        </div>

        {/* Bottom Footer Area (22%) */}
        <div className="h-[22%] bg-[#0b0b0b] flex flex-col items-center justify-center px-4 py-3 gap-2">

          {/* Property Name */}
          <h3 className="text-white font-bold text-xl tracking-widest uppercase text-center w-full">
            {title}
          </h3>

          {/* Content Row */}
          <div className="flex items-center justify-center gap-4 w-full h-full relative">

            {/* Left Metadata */}
            <div className="flex-1 text-right">
              {metadata.map((line, i) => (
                <p key={i} className="text-[#9aa0a6] text-[10px] leading-tight font-medium uppercase tracking-wide">
                  {line}
                </p>
              ))}
            </div>

            {/* Vertical Divider */}
            <div className="h-8 w-[1px] bg-[#333]"></div>

            {/* Right Description */}
            <div className="flex-1 text-left">
              {description.map((line, i) => (
                <p key={i} className="text-[#e5e7eb] text-[10px] leading-tight font-light">
                  {line}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const StepProperty = () => {
  const { project, updateProjectField } = useProject();

  const properties = [
    {
      id: 'Spectra',
      title: 'SPECTRA',
      image: IMAGES.layoutSpectra,
      metadata: ['3BHK', 'GACHIBOWLI'],
      description: ['The Ultimate', 'Downtown', 'Lifestyle']
    },
    {
      id: 'Loft',
      title: 'LOFT',
      image: IMAGES.layoutLoft,
      metadata: ['3BHK', 'Gachibowli'],
      description: ['Ease of living,', 'redefined']
    },
    {
      id: 'Landmark',
      title: 'LANDMARK',
      image: IMAGES.layoutLandmark,
      metadata: ['3, 3.5 & 4 BHKs', 'Kukatpally'],
      description: ['The Great', 'Upgrade']
    },
    {
      id: 'Broadway',
      title: 'BROADWAY',
      image: IMAGES.layoutBroadway,
      metadata: ['3 BHK', 'Financial District'],
      description: ['The Pulse', 'Of Life']
    }
  ];

  return (
    <div className="flex flex-col w-full h-full">

      {/* Global Page Header */}
      <div className="text-center mb-10 lg:mb-14">
        <h1 className="text-[#bdbdbd] tracking-[0.2em] uppercase text-sm font-light mb-3">
          ASBL PROJECTS
        </h1>
        <p className="text-[#111] font-bold tracking-widest text-lg md:text-2xl uppercase">
          UNMISSABLE STATURE, INCOMPARABLE LIVING.
        </p>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 lg:gap-8 w-full max-w-7xl mx-auto px-4">
        {properties.map((prop) => (
          <PropertyCard

            id={prop.id}
            title={prop.title}
            image={prop.image}
            metadata={prop.metadata}
            description={prop.description}
            isSelected={project.layout === prop.id}
            onSelect={() => updateProjectField('layout', prop.id as Project['layout'])}
          />
        ))}
      </div>

    </div>
  );
};