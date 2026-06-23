import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface DesktopRoomTabsProps {
    roomTabs: { label: string; value: string }[];
    activeRoom: string;
    onRoomChange: (room: string) => void;
}

export const DesktopRoomTabs: React.FC<DesktopRoomTabsProps> = ({ roomTabs, activeRoom, onRoomChange }) => {
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const scroll = (direction: 'left' | 'right') => {
        if (scrollContainerRef.current) {
            const scrollAmount = 200;
            if (direction === 'left') {
                scrollContainerRef.current.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
            } else {
                scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
            }
        }
    };

    return (
        <div className="block bg-black border-b border-white/10 py-4">
            <div className="container mx-auto px-6">
                {/* Mobile Single Tab View (< 650px) */}
                <div className="flex items-center justify-between gap-4 min-[650px]:hidden">
                    <button
                        onClick={() => {
                            const currentIndex = roomTabs.findIndex(t => t.value === activeRoom);
                            const prevIndex = currentIndex > 0 ? currentIndex - 1 : roomTabs.length - 1;
                            onRoomChange(roomTabs[prevIndex].value);
                        }}
                        className="w-10 h-10 flex items-center justify-center rounded-full bg-[#1A1A1A] text-gray-400 hover:text-white transition-colors flex-shrink-0"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>

                    <div className="flex-1 bg-[#1A1A1A] h-10 rounded-full flex items-center justify-center px-4">
                        <span className="text-white font-medium text-sm truncate">{activeRoom}</span>
                    </div>

                    <button
                        onClick={() => {
                            const currentIndex = roomTabs.findIndex(t => t.value === activeRoom);
                            const nextIndex = currentIndex < roomTabs.length - 1 ? currentIndex + 1 : 0;
                            onRoomChange(roomTabs[nextIndex].value);
                        }}
                        className="w-10 h-10 flex items-center justify-center rounded-full bg-[#1A1A1A] text-gray-400 hover:text-white transition-colors flex-shrink-0"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>

                {/* Desktop Scrollable View (>= 650px) */}
                <div className="hidden min-[650px]:flex items-center gap-2">
                    <button
                        onClick={() => {
                            scroll('left');
                            const currentIndex = roomTabs.findIndex(t => t.value === activeRoom);
                            const prevIndex = currentIndex > 0 ? currentIndex - 1 : roomTabs.length - 1;
                            onRoomChange(roomTabs[prevIndex].value);
                        }}
                        className="p-2 rounded-full bg-[#111] text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>

                    <div
                        ref={scrollContainerRef}
                        className="flex-1 flex overflow-x-auto no-scrollbar gap-2 mx-2 items-center scroll-smooth"
                    >
                        {
                            roomTabs.map((tab) => (
                                <button
                                    key={tab.value}
                                    onClick={() => onRoomChange(tab.value)}
                                    className={`
                                    relative px-6 py-2 text-sm font-medium transition-all rounded-full whitespace-nowrap
                                    ${activeRoom === tab.value
                                            ? 'text-white'
                                            : 'text-gray-500 hover:text-gray-300'}
                                `}
                                >
                                    {tab.label}
                                    {activeRoom === tab.value && (
                                        <div className="absolute bottom-0 left-6 right-6 h-[2px] bg-white rounded-full"></div>
                                    )}
                                </button>
                            ))
                        }
                    </div>

                    <button
                        onClick={() => {
                            scroll('right');
                            const currentIndex = roomTabs.findIndex(t => t.value === activeRoom);
                            const nextIndex = currentIndex < roomTabs.length - 1 ? currentIndex + 1 : 0;
                            onRoomChange(roomTabs[nextIndex].value);
                        }}
                        className="p-2 rounded-full bg-[#111] text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};
