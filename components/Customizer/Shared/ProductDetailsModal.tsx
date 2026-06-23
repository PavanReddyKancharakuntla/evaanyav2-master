import React from 'react';
import { X } from 'lucide-react';
import { convertDimensions } from '../../../utils/dimensionConverter';

interface ProductDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    product: {
        name: string;
        category: string;
        room: string;
        basePrice: number;
        description?: string;
        materials?: string;
        dimensionsMm?: string;
        dimensionsFtIn?: string;
        dimensionsFt?: string; // Source for fallback calculation
        noOfUnits?: number;
    } | null;
}

export const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({ isOpen, onClose, product }) => {
    if (!isOpen || !product) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Content */}
            <div className="relative bg-black border border-white/20 rounded-xl shadow-2xl w-[90%] md:w-full max-w-[360px] md:max-w-2xl lg:max-w-3xl max-h-[85vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
                <div className="p-5 md:p-10">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-4 md:mb-8">
                        <h3 className="text-gray-400 text-sm md:text-base font-medium">View Details</h3>
                        <button onClick={onClose} className="text-white hover:text-gray-300">
                            <X className="w-5 h-5 md:w-6 md:h-6" />
                        </button>
                    </div>

                    {/* Room / Category */}
                    <p className="text-gray-500 text-sm md:text-lg mb-6 md:mb-6">
                        {product.room} / {product.category}
                    </p>

                    {/* Product Name & Price */}
                    <div className="flex justify-between items-start mb-6 md:mb-6">
                        <h2 className="text-lg md:text-3xl font-bold text-white pr-4 leading-tight">
                            {product.name}
                            {(product.noOfUnits || 0) > 0 && ` (${product.noOfUnits})`}
                        </h2>
                        <span className="text-lg md:text-3xl font-medium text-white shrink-0">
                            ₹{product.basePrice?.toLocaleString('en-IN') || '0'}
                        </span>
                    </div>

                    {/* Product Description */}
                    {product.description && (
                        <p className="text-gray-400 text-sm md:text-lg mb-6 md:mb-6 leading-relaxed">{product.description}</p>
                    )}

                    {/* Specs */}
                    <div className="space-y-6 md:space-y-6 text-gray-500 text-sm md:text-lg">


                        {/* Dimensions with Fallback Logic */}
                        {(() => {
                            // Use stored values if available
                            let displayMm = product.dimensionsMm;
                            let displayFtIn = product.dimensionsFtIn;

                            // Fallback: Calculate if missing but we have source feet
                            if ((!displayMm || !displayFtIn) && product.dimensionsFt) {
                                const converted = convertDimensions(product.dimensionsFt);
                                if (!displayMm) displayMm = converted.mm;
                                if (!displayFtIn) displayFtIn = converted.ftIn;
                            }

                            if (displayMm && displayFtIn) {
                                return <p>{displayMm} ({displayFtIn})</p>;
                            }
                            return null;
                        })()}

                        {/* Materials */}
                        {product.materials && (
                            <p>{product.materials}</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
