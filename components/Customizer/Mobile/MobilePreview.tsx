import React, { useState } from 'react';
import { Maximize2 } from 'lucide-react';

interface MobilePreviewProps {
    imageSrc: string;
    altText: string;
}

export const MobilePreview: React.FC<MobilePreviewProps> = ({ imageSrc, altText }) => {
    const [isFullscreenPreview, setIsFullscreenPreview] = useState(false);

    return (
        <div className={`relative ${isFullscreenPreview ? 'fixed inset-0 z-[100]' : 'h-[35vh]'} bg-black`}>
            <img
                src={imageSrc}
                alt={altText}
                className="w-full h-full object-cover"
            />
            {/* Fullscreen toggle */}
            <button
                onClick={() => setIsFullscreenPreview(!isFullscreenPreview)}
                className="absolute bottom-4 right-4 p-2 bg-white/90 backdrop-blur-sm rounded-lg shadow-lg hover:bg-white transition-colors"
            >
                <Maximize2 className="w-5 h-5 text-ink" />
            </button>
            {isFullscreenPreview && (
                <button
                    onClick={() => setIsFullscreenPreview(false)}
                    className="absolute top-4 right-4 p-2 bg-white/90 backdrop-blur-sm rounded-lg shadow-lg"
                >
                    <span className="text-ink font-medium text-sm">Close</span>
                </button>
            )}
        </div>
    );
};
