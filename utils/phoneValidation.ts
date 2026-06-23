// Phone validation utility for international phone numbers

export interface CountryValidationRule {
    code: string;
    name: string;
    pattern: RegExp;
    minLength: number;
    maxLength: number;
    example: string;
}

// Country-specific validation rules
export const PHONE_VALIDATION_RULES: Record<string, CountryValidationRule> = {
    IN: {
        code: '+91',
        name: 'India',
        pattern: /^[6-9]\d{9}$/,
        minLength: 10,
        maxLength: 10,
        example: '9876543210'
    },
    US: {
        code: '+1',
        name: 'United States',
        pattern: /^\d{10}$/,
        minLength: 10,
        maxLength: 10,
        example: '2025550123'
    },
    GB: {
        code: '+44',
        name: 'United Kingdom',
        pattern: /^\d{10,11}$/,
        minLength: 10,
        maxLength: 11,
        example: '7400123456'
    },
    DE: {
        code: '+49',
        name: 'Germany',
        pattern: /^\d{7,11}$/,
        minLength: 7,
        maxLength: 11,
        example: '1512345678'
    },
    AU: {
        code: '+61',
        name: 'Australia',
        pattern: /^\d{9,10}$/,
        minLength: 9,
        maxLength: 10,
        example: '412345678'
    },
    CA: {
        code: '+1',
        name: 'Canada',
        pattern: /^\d{10}$/,
        minLength: 10,
        maxLength: 10,
        example: '4165551234'
    }
};

// Generic fallback for countries not in the list
const GENERIC_PHONE_PATTERN = /^\d{7,15}$/;

/**
 * Validate phone number based on country code
 * @param phoneNumber - The phone number without country code
 * @param countryCode - ISO 3166-1 alpha-2 country code (e.g., 'IN', 'US')
 * @returns true if valid, false otherwise
 */
export const validatePhoneByCountry = (
    phoneNumber: string,
    countryCode: string
): boolean => {
    // Remove all non-digit characters
    const cleanPhone = phoneNumber.replace(/\D/g, '');

    // Get validation rule for country
    const rule = PHONE_VALIDATION_RULES[countryCode.toUpperCase()];

    if (rule) {
        return rule.pattern.test(cleanPhone);
    }

    // Fallback to generic validation
    return GENERIC_PHONE_PATTERN.test(cleanPhone);
};

/**
 * Format phone number to international E.164 format
 * @param phoneNumber - The phone number without country code
 * @param countryCode - ISO 3166-1 alpha-2 country code
 * @returns Formatted phone number (e.g., '+919876543210')
 */
export const formatToInternational = (
    phoneNumber: string,
    countryCode: string
): string => {
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    const rule = PHONE_VALIDATION_RULES[countryCode.toUpperCase()];

    if (rule) {
        return `${rule.code}${cleanPhone}`;
    }

    // Fallback - return with generic format
    return `+${cleanPhone}`;
};

/**
 * Get validation error message for a country
 * @param countryCode - ISO 3166-1 alpha-2 country code
 * @returns Error message string
 */
export const getPhoneErrorMessage = (countryCode: string): string => {
    const rule = PHONE_VALIDATION_RULES[countryCode.toUpperCase()];

    if (rule) {
        if (rule.minLength === rule.maxLength) {
            return `Please enter a valid ${rule.maxLength}-digit ${rule.name} mobile number`;
        }
        return `Please enter a valid ${rule.name} mobile number (${rule.minLength}-${rule.maxLength} digits)`;
    }

    return 'Please enter a valid mobile number (7-15 digits)';
};

/**
 * Extract country code from international phone number
 * @param internationalPhone - Phone in E.164 format (e.g., '+919876543210')
 * @returns Country code or null
 */
export const extractCountryCode = (internationalPhone: string): string | null => {
    if (!internationalPhone.startsWith('+')) {
        return null;
    }

    // Try to match against known country codes
    for (const [countryCode, rule] of Object.entries(PHONE_VALIDATION_RULES)) {
        if (internationalPhone.startsWith(rule.code)) {
            return countryCode;
        }
    }

    return null;
};
