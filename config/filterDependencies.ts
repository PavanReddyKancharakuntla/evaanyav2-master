/**
 * Filter Dependencies Configuration
 * 
 * Defines the cascading dependencies between:
 * Space Size → Orientation → Layout Type (homeType)
 */

export interface FilterConfig {
    orientations: ('East Facing' | 'West Facing')[];
    homeTypes: {
        'East Facing'?: string[];
        'West Facing'?: string[];
    };
}

export type SizeFilterMap = Record<string, FilterConfig>;

/**
 * Configuration mapping:
 * - Each size defines available orientations
 * - Each orientation within a size defines available home types
 */
export const FILTER_DEPENDENCIES: SizeFilterMap = {
    '1980 sq.ft': {
        orientations: ['East Facing', 'West Facing'],
        homeTypes: {
            'East Facing': ['Type 1', 'Type 2'],
            'West Facing': ['Type 1', 'Type 2'],
        },
    },
    '2210 sq.ft': {
        orientations: ['East Facing'], // Only East Facing available
        homeTypes: {
            'East Facing': ['Type 1', 'Type 2'],
        },
    },
    '2220 sq.ft': {
        orientations: ['East Facing', 'West Facing'],
        homeTypes: {
            'East Facing': ['Type 1', 'Type 2'],
            'West Facing': ['NB Type-1', 'NB Type-2', 'SB Type-1', 'SB Type-2'],
        },
    },
};

/**
 * Get available orientations for a given size
 */
export const getAvailableOrientations = (
    size: string | null
): ('East Facing' | 'West Facing')[] => {
    if (!size || !FILTER_DEPENDENCIES[size]) {
        return ['East Facing', 'West Facing']; // Default: all options
    }
    return FILTER_DEPENDENCIES[size].orientations;
};

/**
 * Get available home types for a given size and orientation
 */
export const getAvailableHomeTypes = (
    size: string | null,
    orientation: 'East Facing' | 'West Facing' | null
): string[] => {
    if (!size || !orientation || !FILTER_DEPENDENCIES[size]) {
        return ['Type 1', 'Type 2']; // Default options
    }

    const config = FILTER_DEPENDENCIES[size];
    return config.homeTypes[orientation] || ['Type 1', 'Type 2'];
};

/**
 * Check if an orientation is available for a given size
 */
export const isOrientationAvailable = (
    size: string | null,
    orientation: 'East Facing' | 'West Facing'
): boolean => {
    const available = getAvailableOrientations(size);
    return available.includes(orientation);
};

/**
 * Check if a home type is available for a given size and orientation
 */
export const isHomeTypeAvailable = (
    size: string | null,
    orientation: 'East Facing' | 'West Facing' | null,
    homeType: string
): boolean => {
    const available = getAvailableHomeTypes(size, orientation);
    return available.includes(homeType);
};
