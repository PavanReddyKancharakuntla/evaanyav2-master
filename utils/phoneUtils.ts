/**
 * Utility functions for phone number formatting and masking
 */

/**
 * Masks phone number showing only last 3 digits
 * Example: +919876543210 → +91 ********210
 */
export const maskPhoneNumber = (fullPhone: string): string => {
    if (!fullPhone) return '';

    const cleaned = fullPhone.replace(/\s/g, '');
    const last3 = cleaned.slice(-3);
    const countryCode = cleaned.slice(0, 3);

    return `${countryCode} ${'*'.repeat(8)}${last3}`;
};

/**
 * Country flag emojis mapping
 */
export const COUNTRY_FLAGS: Record<string, string> = {
    IN: '🇮🇳',
    US: '🇺🇸',
    GB: '🇬🇧',
    DE: '🇩🇪',
    AU: '🇦🇺',
    CA: '🇨🇦'
};
