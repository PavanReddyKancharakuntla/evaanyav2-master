import React, { useState } from 'react';
import { Loader2, User, Mail } from 'lucide-react';

interface ProfileCompletionFormProps {
    onSubmit: (name: string, email: string) => Promise<void>;
    phoneNumber: string;
}

export const ProfileCompletionForm: React.FC<ProfileCompletionFormProps> = ({
    onSubmit,
    phoneNumber
}) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [nameError, setNameError] = useState('');
    const [emailError, setEmailError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Validate name
    const validateName = (value: string): boolean => {
        if (!value.trim()) {
            setNameError('Name is required');
            return false;
        }
        if (value.trim().length < 2) {
            setNameError('Name must be at least 2 characters');
            return false;
        }
        setNameError('');
        return true;
    };

    // Validate email
    const validateEmail = (value: string): boolean => {
        if (!value.trim()) {
            setEmailError('Email is required');
            return false;
        }
        if (!emailRegex.test(value)) {
            setEmailError('Please enter a valid email address');
            return false;
        }
        setEmailError('');
        return true;
    };

    // Handle name change with real-time validation
    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setName(value);
        if (value.trim()) {
            validateName(value);
        } else {
            setNameError('');
        }
    };

    // Handle email change with real-time validation
    const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setEmail(value);
        if (value.trim()) {
            validateEmail(value);
        } else {
            setEmailError('');
        }
    };

    // Handle form submission
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validate all fields
        const isNameValid = validateName(name);
        const isEmailValid = validateEmail(email);

        if (!isNameValid || !isEmailValid) {
            return;
        }

        setIsSubmitting(true);
        try {
            await onSubmit(name.trim(), email.trim());
        } catch (error) {
            console.error('Profile completion error:', error);
            alert('Failed to complete profile. Please try again.');
            setIsSubmitting(false);
        }
    };

    // Check if form is valid
    const isFormValid = name.trim().length >= 2 && emailRegex.test(email) && !nameError && !emailError;

    // Prevent browser back/close
    React.useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            e.preventDefault();
            e.returnValue = '';
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, []);

    return (
        <div className="min-h-screen bg-black flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="bg-[#111] border border-white/10 rounded-2xl p-8">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-light text-white mb-2">Complete Your Profile</h1>
                        <p className="text-gray-400 text-sm">
                            We verified your phone: <span className="text-white font-medium">{phoneNumber}</span>
                        </p>
                        <p className="text-gray-500 text-xs mt-2">
                            Please provide a few more details to get started
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Name Input */}
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
                                Full Name <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    id="name"
                                    type="text"
                                    value={name}
                                    onChange={handleNameChange}
                                    onBlur={() => validateName(name)}
                                    placeholder="Enter your full name"
                                    className={`w-full pl-11 pr-4 py-3 bg-black/50 border ${nameError ? 'border-red-500' : 'border-white/20'
                                        } rounded-lg text-white placeholder-gray-600 focus:outline-none focus:border-white/50 transition-colors`}
                                    disabled={isSubmitting}
                                    autoFocus
                                />
                            </div>
                            {nameError && (
                                <p className="mt-1 text-xs text-red-400">{nameError}</p>
                            )}
                        </div>

                        {/* Email Input */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                                Email Address <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={handleEmailChange}
                                    onBlur={() => validateEmail(email)}
                                    placeholder="your.email@example.com"
                                    className={`w-full pl-11 pr-4 py-3 bg-black/50 border ${emailError ? 'border-red-500' : 'border-white/20'
                                        } rounded-lg text-white placeholder-gray-600 focus:outline-none focus:border-white/50 transition-colors`}
                                    disabled={isSubmitting}
                                />
                            </div>
                            {emailError && (
                                <p className="mt-1 text-xs text-red-400">{emailError}</p>
                            )}
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={!isFormValid || isSubmitting}
                            className="w-full py-3 rounded-lg bg-white text-black font-medium hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    <span>Creating Account...</span>
                                </>
                            ) : (
                                <span>Continue</span>
                            )}
                        </button>
                    </form>

                    {/* Info Note */}
                    <p className="mt-6 text-center text-xs text-gray-600">
                        This information helps us personalize your experience
                    </p>
                </div>
            </div>
        </div>
    );
};
