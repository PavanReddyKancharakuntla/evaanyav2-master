import React from 'react';
import { ChevronRight } from 'lucide-react';

interface MobileCategoryListProps {
    productsByCategory: Record<string, any[]>;
    categories: string[];
    projectItems: any[];
    activeRoom: string;
    onSelectCategory: (category: string) => void;
    formatCurrency: (val: number) => string;
}

export const MobileCategoryList: React.FC<MobileCategoryListProps> = ({
    productsByCategory,
    categories,
    projectItems,
    activeRoom,
    onSelectCategory,
    formatCurrency
}) => {
    return (
        <div className="flex-1 overflow-y-auto min-h-0 bg-black p-4 space-y-3 pb-24">
            {categories.map((category) => {
                const categoryTotal = projectItems
                    .filter(item => item.room === activeRoom && item.category === category)
                    .reduce((sum, item) => sum + (item.unitPrice * item.qty), 0);

                const itemCount = projectItems.filter(item => item.room === activeRoom && item.category === category && item.qty > 0).length;

                return (
                    <button
                        key={category}
                        onClick={() => onSelectCategory(category)}
                        className="w-full bg-[#111] border border-white/10 rounded-xl p-4 flex items-center justify-between active:bg-[#222] transition-colors"
                    >
                        <div className="text-left">
                            <h3 className="text-white font-medium mb-1">{category}</h3>
                            <div className="flex items-center gap-2 text-sm">
                                <span className={`font-medium ${categoryTotal > 0 ? 'text-white' : 'text-gray-500'}`}>
                                    {formatCurrency(categoryTotal)}
                                </span>
                                {itemCount > 0 && (
                                    <span className="text-xs text-gray-400">({itemCount} selected)</span>
                                )}
                            </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-500" />
                    </button>
                );
            })}
        </div>
    );
};
