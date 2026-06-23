import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ProductDetailsModal } from '../Shared/ProductDetailsModal';

interface DesktopCategoryCardProps {
    category: string;
    products: any[];
    projectItems: any[];
    activeRoom: string;
    categoryImage: string;
    onItemToggle: (id: string, productId: string, room: string, productDetails: any) => void;
    onUpdateVariant: (itemId: string, variantName: string, priceModifier: number) => void;
    formatCurrency: (val: number) => string;
}

export const DesktopCategoryCard: React.FC<DesktopCategoryCardProps> = ({
    category,
    products,
    projectItems,
    activeRoom,
    categoryImage,
    onItemToggle,
    onUpdateVariant,
    formatCurrency
}) => {
    const [isExpanded, setIsExpanded] = useState(true);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<any>(null);

    const categoryTotal = projectItems
        .filter(item => item.room === activeRoom && item.category === category)
        .reduce((sum, item) => sum + (item.unitPrice * item.qty), 0);

    const handleViewDetails = (product: any) => {
        setSelectedProduct(product);
        setShowDetailsModal(true);
    };

    const handleCloseModal = () => {
        setShowDetailsModal(false);
        setSelectedProduct(null);
    };

    return (
        <>
            <div className="bg-black/50 overflow-hidden flex flex-row justify-between gap-4 min-h-[430px] h-[65%] mb-12 transition-all duration-300">
                {/* Left: Image Column - Stretches with card content */}
                <div className="w-[60%] relative rounded-2xl shrink-0 h-[430px]">
                    <img
                        src={categoryImage}
                        alt={category}
                        className="absolute inset-0 w-full h-full object-cover rounded-2xl"
                    />
                </div>

                {/* Right: Controls - Expands freely */}
                <div className="w-[35%] flex flex-col bg-black">
                    {/* Header */}
                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="p-6 border-b border-white/10 flex items-start justify-between bg-black hover:bg-white/5 transition-colors text-left relative z-10"
                    >
                        <div className="flex-1">
                            <h3 className="text-xl font-bold text-white mb-1">{category}</h3>
                            <p className="text-lg text-gray-400">{formatCurrency(categoryTotal)}</p>
                        </div>
                        {isExpanded ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                    </button>

                    {/* Product List with Smooth Animation */}
                    <AnimatePresence initial={false}>
                        {isExpanded && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.4, ease: [0.04, 0.62, 0.23, 0.98] }}
                                className="overflow-hidden"
                            >
                                <div className="p-6 space-y-4">
                                    {products.map((product) => {
                                        const selectedItem = projectItems.find(i => i.productId === product.productId && i.room === activeRoom);
                                        const isSelected = selectedItem ? selectedItem.qty > 0 : false;
                                        const toggleId = selectedItem?.id || `new-item-${product.productId}`;

                                        return (
                                            <div key={product.productId} className="bg-transparent p-4 ">
                                                <div className="flex items-start gap-3 items-center">
                                                    <button
                                                        onClick={() => onItemToggle(toggleId, product.productId, activeRoom, product)}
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
                                                    <div className="flex-1">
                                                        <h4 className="text-base font-semibold text-white">{product.name}</h4>
                                                        <p className="text-sm text-gray-400 mt-0.5">{formatCurrency(product.basePrice)}</p>
                                                    </div>
                                                    <button
                                                        onClick={() => handleViewDetails(product)}
                                                        className="px-3 py-1 text-xs border border-white/20 rounded-full text-gray-400 hover:text-white hover:border-white transition-colors"
                                                    >
                                                        View Details
                                                    </button>
                                                </div>

                                                {/* Variants (if selected) */}
                                                {isSelected && product.variants?.length > 0 && (
                                                    <div className="mt-3 pt-3 border-t border-white/10 pl-8">
                                                        <div className="flex flex-wrap gap-2">
                                                            {product.variants.map((variant: any) => (
                                                                <button
                                                                    key={variant.name}
                                                                    onClick={() => selectedItem && onUpdateVariant(selectedItem.id, variant.name, variant.priceModifier)}
                                                                    className={`px-3 py-1 text-xs rounded-full border transition-colors ${selectedItem.variantName === variant.name
                                                                        ? 'bg-white text-black border-white'
                                                                        : 'bg-transparent text-gray-400 border-gray-700 hover:border-gray-500'
                                                                        }`}
                                                                >
                                                                    {variant.name}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            <ProductDetailsModal
                isOpen={showDetailsModal}
                onClose={handleCloseModal}
                product={selectedProduct}
            />
        </>
    );
};
