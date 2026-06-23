import React, { useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { convertDimensions } from '../../../utils/dimensionConverter';

interface MobileCategoryDetailProps {
    category: string;
    products: any[];
    projectItems: any[];
    activeRoom: string;
    onClose: () => void;
    hasPrev: boolean;
    hasNext: boolean;
    onPrevCategory: () => void;
    onNextCategory: () => void;
    onToggleItem: (id: string, productId: string, room: string, productDetails: any) => void;
    formatCurrency: (val: number) => string;
}

export const MobileCategoryDetail: React.FC<MobileCategoryDetailProps> = ({
    category,
    products,
    projectItems,
    activeRoom,
    onClose,
    hasPrev,
    hasNext,
    onPrevCategory,
    onNextCategory,
    onToggleItem,
    formatCurrency
}) => {
    // Track which products are expanded
    const [expandedProducts, setExpandedProducts] = useState<Record<string, boolean>>({});

    const toggleExpanded = (productId: string) => {
        setExpandedProducts(prev => ({
            ...prev,
            [productId]: !prev[productId]
        }));
    };
    return (
        <div className="flex flex-col h-full bg-black">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/10 shrink-0">
                <button
                    onClick={onClose}
                    className="p-2 -ml-2 text-gray-400 hover:text-white"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-4">
                    <button
                        onClick={onPrevCategory}
                        disabled={!hasPrev}
                        className="p-2 text-gray-400 disabled:opacity-30 hover:text-white"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <span className="font-semibold text-white">{category}</span>
                    <button
                        onClick={onNextCategory}
                        disabled={!hasNext}
                        className="p-2 text-gray-400 disabled:opacity-30 hover:text-white"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
                <div className="w-9" /> {/* Spacer for centering */}
            </div>

            {/* Product List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-24">
                {products.length === 0 ? (
                    <div className="text-center text-gray-500 py-10">
                        No products available in this category.
                    </div>
                ) : (
                    products.map((product) => {
                        const selectedItem = projectItems.find(i => i.productId === product.productId && i.room === activeRoom);
                        const isSelected = selectedItem ? selectedItem.qty > 0 : false;
                        const toggleId = selectedItem?.id || `new-item-${product.productId}`;
                        const isExpanded = expandedProducts[product.productId] || false;

                        return (
                            <div key={product.productId} className="bg-[#111] border border-white/10 rounded-xl p-4">
                                <div className="flex items-start gap-4">
                                    <button
                                        onClick={() => onToggleItem(toggleId, product.productId, activeRoom, product)}
                                        className="mt-1 flex-shrink-0"
                                    >
                                        {isSelected ? (
                                            <div className="bg-white rounded text-black p-0.5">
                                                <Check className="w-4 h-4" />
                                            </div>
                                        ) : (
                                            <div className="w-5 h-5 border-2 border-gray-600 rounded hover:border-white transition-colors" />
                                        )}
                                    </button>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start gap-3">
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-white font-medium">{product.name}</h4>
                                                <p className="text-gray-400 font-medium mt-1">
                                                    {formatCurrency(product.basePrice)}
                                                </p>
                                            </div>

                                            {/* View Details Button */}
                                            <button
                                                onClick={() => toggleExpanded(product.productId)}
                                                className="flex items-center gap-1 text-xs text-gray-400 hover:text-white transition-colors shrink-0"
                                            >
                                                <span>View Details</span>
                                                {isExpanded ? (
                                                    <ChevronUp className="w-3 h-3" />
                                                ) : (
                                                    <ChevronDown className="w-3 h-3" />
                                                )}
                                            </button>
                                        </div>

                                        {/* Expanded Details */}
                                        {isExpanded && (
                                            <div className="mt-4 pt-4 border-t border-white/10 space-y-4">
                                                {/* Full Description */}
                                                {product.description && (
                                                    <div>
                                                        <p className="text-xs text-gray-400 mb-1 font-medium">Description</p>
                                                        <p className="text-gray-300 text-xs leading-relaxed">
                                                            {product.description}
                                                        </p>
                                                    </div>
                                                )}

                                                {/* Dimensions - matching desktop modal logic */}
                                                {(() => {
                                                    let displayMm = product.dimensionsMm;
                                                    let displayFtIn = product.dimensionsFtIn;

                                                    // Fallback: Calculate if missing but we have source feet
                                                    if ((!displayMm || !displayFtIn) && product.dimensionsFt) {
                                                        const converted = convertDimensions(product.dimensionsFt);
                                                        if (!displayMm) displayMm = converted.mm;
                                                        if (!displayFtIn) displayFtIn = converted.ftIn;
                                                    }

                                                    if (displayMm && displayFtIn) {
                                                        return (
                                                            <div>
                                                                <p className="text-xs text-gray-400 mb-1 font-medium">Dimensions</p>
                                                                <p className="text-gray-300 text-xs leading-relaxed">
                                                                    {displayMm} ({displayFtIn})
                                                                </p>
                                                            </div>
                                                        );
                                                    }
                                                    return null;
                                                })()}

                                                {/* Materials */}
                                                {product.materials && (
                                                    <div>
                                                        <p className="text-xs text-gray-400 mb-1 font-medium">Materials</p>
                                                        <p className="text-gray-300 text-xs leading-relaxed">
                                                            {product.materials}
                                                        </p>
                                                    </div>
                                                )}

                                                {/* Variants */}
                                                {product.variants && product.variants.length > 0 && (
                                                    <div>
                                                        <p className="text-xs text-gray-400 mb-2 font-medium">Available Variants</p>
                                                        <div className="space-y-2">
                                                            {product.variants.map((variant: any, idx: number) => (
                                                                <div
                                                                    key={idx}
                                                                    className="text-xs text-gray-300 bg-black/30 px-2 py-1.5 rounded"
                                                                >
                                                                    <span className="font-medium">{variant.name}</span>
                                                                    {variant.priceModifier !== 0 && (
                                                                        <span className="text-gray-400 ml-2">
                                                                            ({variant.priceModifier > 0 ? '+' : ''}{formatCurrency(variant.priceModifier)})
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            ))}
                                                        </div>
                                                        <p className="text-xs text-gray-500 mt-2 italic">
                                                            Note: Variant selection is available on desktop
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};
