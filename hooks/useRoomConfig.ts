// Hook to fetch room configurations from Firestore
// This allows room/category changes in admin panel to reflect in client app

import { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, where } from 'firebase/firestore';
import { db } from '../src/firebase';

export interface RoomConfig {
    id: string;
    name: string;
    categories: string[];
    sortOrder: number;
    isActive: boolean;
}

// Fallback values if Firestore is empty
const FALLBACK_ROOMS = ['Entrance', 'Living Room', 'Dining Room', 'Kitchen', 'Master Bedroom', "Children's Bedroom", 'Guest Bedroom', 'Additionals'];
const FALLBACK_CATEGORIES: Record<string, string[]> = {
    'Entrance': ['Shoe Rack', 'Pooja'],
    'Living Room': ['TV Unit', 'Sofa Back Wall', 'Accent Wall', 'Vanity unit'],
    'Dining Room': ['Crockery Unit', 'Crockery Unit Opp Wall'],
    'Master Bedroom': ['Bed Back Wall', 'Dressing Unit', 'Wardrobe', 'TV Unit'],
    "Children's Bedroom": ['Bed Back Wall', 'Study Unit', 'Wardrobe', 'Dressing Unit'],
    'Guest Bedroom': ['Bed Back Wall', 'Dressing Unit', 'Wardrobe'],
    'Kitchen': ['Kitchen-Profile', 'Kitchen-Bottom', 'Kitchen-Top', 'Granite & Dado', 'Pooja'],
    'Additionals': ['Ceiling', 'Electrical', 'Bathroom', 'Finish']
};

interface UseRoomConfigReturn {
    rooms: string[];
    categories: Record<string, string[]>;
    loading: boolean;
    error: string | null;
}

export const useRoomConfig = (): UseRoomConfigReturn => {
    const [rooms, setRooms] = useState<string[]>(FALLBACK_ROOMS);
    const [categories, setCategories] = useState<Record<string, string[]>>(FALLBACK_CATEGORIES);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchRoomConfigs = async () => {
            try {
                const roomsRef = collection(db, 'room_config');
                // Fetch all docs and filter/sort client-side to avoid composite index requirement
                const snapshot = await getDocs(roomsRef);

                if (snapshot.docs.length > 0) {
                    const allConfigs = snapshot.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data()
                    } as RoomConfig));

                    // Filter active and sort by sortOrder client-side
                    const configs = allConfigs
                        .filter(c => c.isActive)
                        .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

                    if (configs.length > 0) {
                        // Extract room names and categories
                        const roomNames = configs.map(c => c.name);
                        const categoryMap: Record<string, string[]> = {};
                        configs.forEach(c => {
                            categoryMap[c.name] = c.categories;
                        });

                        setRooms(roomNames);
                        setCategories(categoryMap);
                    }
                }
            } catch (err) {
                console.error('Error fetching room configs:', err);
                setError(err instanceof Error ? err.message : 'Failed to fetch room config');
                // Keep using fallback values
            } finally {
                setLoading(false);
            }
        };

        fetchRoomConfigs();
    }, []);

    return { rooms, categories, loading, error };
};
