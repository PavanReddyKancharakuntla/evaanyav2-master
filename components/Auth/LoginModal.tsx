import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Loader2, X, ChevronDown } from 'lucide-react';
import { ConfirmationResult, updateProfile } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../src/firebase';
import { useNavigate } from 'react-router-dom';
import { validatePhoneByCountry, formatToInternational, getPhoneErrorMessage, PHONE_VALIDATION_RULES } from '../../utils/phoneValidation';
import { maskPhoneNumber, COUNTRY_FLAGS } from '../../utils/phoneUtils';
import { OTPInput } from './OTPInput';

interface LoginModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
    const { user, sendOTP, verifyOTP, setupRecaptcha, clearRecaptcha, loginWithGoogle } = useAuth();
    const navigate = useNavigate();

    // Form state
    const [mode, setMode] = useState<'signup' | 'signin'>('signup'); // Track signup vs signin
    const [step, setStep] = useState<'signup' | 'signin' | 'otp' | 'complete_profile'>('signup');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [selectedCountry, setSelectedCountry] = useState('IN');
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
    const [googleUser, setGoogleUser] = useState<any>(null); // Store Google user for profile completion

    // Initialize Recaptcha
    useEffect(() => {
        if (isOpen && step === 'signup') {
            const timer = setTimeout(() => {
                const element = document.getElementById('signup-recaptcha-container');
                if (element) {
                    try {
                        setupRecaptcha('signup-recaptcha-container');
                    } catch (err) {
                        console.error('Failed to init recaptcha', err);
                    }
                }
            }, 300);
            return () => {
                clearTimeout(timer);
                clearRecaptcha();
            };
        }
    }, [isOpen, step, setupRecaptcha, clearRecaptcha]);

    const handleSignIn = async (e: React.FormEvent) => {
        e.preventDefault();

        const cleanPhone = phoneNumber.replace(/\D/g, '');
        if (!validatePhoneByCountry(cleanPhone, selectedCountry)) {
            alert(getPhoneErrorMessage(selectedCountry));
            return;
        }

        setLoading(true);
        try {
            if (!window.recaptchaVerifier) {
                const element = document.getElementById('signin-recaptcha-container');
                if (element) {
                    setupRecaptcha('signin-recaptcha-container');
                } else {
                    throw new Error('Recaptcha container not found');
                }
            }

            const internationalPhone = formatToInternational(cleanPhone, selectedCountry);
            const result = await sendOTP(internationalPhone);
            setConfirmationResult(result);
            setStep('otp');
        } catch (error: any) {
            console.error('Error sending OTP:', error);
            let errorMessage = 'Failed to send OTP. Please try again.';

            if (error.code === 'auth/invalid-phone-number') {
                errorMessage = 'The phone number is invalid.';
            } else if (error.code === 'auth/quota-exceeded') {
                errorMessage = 'SMS quota exceeded. Please try again later.';
            } else if (error.code === 'auth/too-many-requests') {
                errorMessage = 'Too many requests. Please try again later.';
            }

            alert(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleSendOTP = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validate inputs
        if (!name.trim()) {
            alert('Please enter your name');
            return;
        }

        if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            alert('Please enter a valid email address');
            return;
        }

        const cleanPhone = phoneNumber.replace(/\D/g, '');
        if (!validatePhoneByCountry(cleanPhone, selectedCountry)) {
            alert(getPhoneErrorMessage(selectedCountry));
            return;
        }

        setLoading(true);
        try {
            // Lazy initialization if not ready
            if (!window.recaptchaVerifier) {
                const element = document.getElementById('signup-recaptcha-container');
                if (element) {
                    setupRecaptcha('signup-recaptcha-container');
                } else {
                    throw new Error('Recaptcha container not found');
                }
            }

            const internationalPhone = formatToInternational(cleanPhone, selectedCountry);
            const result = await sendOTP(internationalPhone);
            setConfirmationResult(result);
            setStep('otp');
        } catch (error: any) {
            console.error('Error sending OTP:', error);
            let errorMessage = 'Failed to send OTP. Please try again.';

            if (error.code === 'auth/invalid-phone-number') {
                errorMessage = 'The phone number is invalid.';
            } else if (error.code === 'auth/quota-exceeded') {
                errorMessage = 'SMS quota exceeded. Please try again later.';
            } else if (error.code === 'auth/too-many-requests') {
                errorMessage = 'Too many requests. Please try again later.';
            } else if (phoneNumber === '9999999999') {
                errorMessage = '⚠️ Test number detected! Configure +919999999999 as a test phone number in Firebase Console (Authentication → Sign-in method → Phone → Test phone numbers) with OTP 123456';
            }

            alert(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOTP = async () => {
        if (!confirmationResult || otp.length !== 6) return;

        setLoading(true);
        try {
            const verifiedUser = await verifyOTP(confirmationResult, otp);

            if (googleUser) {
                // If we are verifying OTP for a Google user adding a phone number
                await saveGoogleProfile(verifiedUser.phoneNumber);
            } else {
                // CRITICAL: Differentiate between Sign Up and Sign In
                if (mode === 'signup') {
                    // Original flow for phone number sign-up
                    // Update Firebase Auth profile FIRST
                    await updateProfile(verifiedUser, {
                        displayName: name.trim()
                    });

                    // Now save to Firestore locations
                    const userDocRef = doc(db, 'users', verifiedUser.uid);
                    const profileDocRef = doc(db, 'users', verifiedUser.uid, 'profile', 'data');

                    const profileData = {
                        uid: verifiedUser.uid,
                        name: name.trim(),
                        displayName: name.trim(),
                        email: email.trim(),
                        phone: verifiedUser.phoneNumber,
                        photoURL: verifiedUser.photoURL || null,
                        createdAt: new Date().toISOString(),
                        lastActive: new Date().toISOString(),
                        lastLogin: new Date(),
                        totalProjects: 0
                    };

                    // Save to users/{uid} (for general access)
                    await setDoc(userDocRef, profileData, { merge: true });

                    // Save to users/{uid}/profile/data (for admin analytics)
                    await setDoc(profileDocRef, profileData, { merge: true });
                } else {
                    // Sign In flow - just update lastLogin
                    const userDocRef = doc(db, 'users', verifiedUser.uid);
                    await setDoc(userDocRef, {
                        lastLogin: new Date(),
                        lastActive: new Date().toISOString()
                    }, { merge: true });
                }

                onClose();
                navigate('/my-projects');
            }
        } catch (error) {
            console.error('Error verifying OTP:', error);
            alert('Invalid OTP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSignIn = async () => {
        setLoading(true);
        try {
            const user = await loginWithGoogle();

            // Check if user profile already exists with phone number
            const userDocRef = doc(db, 'users', user.uid);
            const userDoc = await getDoc(userDocRef);

            if (userDoc.exists() && userDoc.data().phone) {
                // User exists and has phone - update login time and proceed
                await setDoc(userDocRef, {
                    lastLogin: new Date(),
                    lastActive: new Date().toISOString()
                }, { merge: true });

                onClose();
                navigate('/my-projects');
                return;
            }

            // Store Google user data
            setGoogleUser(user);
            setName(user.displayName || '');
            setEmail(user.email || '');

            // Show profile completion step to collect mobile number
            setStep('complete_profile');
        } catch (error) {
            console.error('Google sign-in failed:', error);
            alert('Google sign-in failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleCompleteProfile = async (e: React.FormEvent) => {
        e.preventDefault();

        // Phone is optional for Google users
        if (!phoneNumber.trim()) {
            // Skip phone, just save Google data
            await saveGoogleProfile(null);
            return;
        }

        // Validate phone format
        const cleanPhone = phoneNumber.replace(/\D/g, '');
        if (!validatePhoneByCountry(cleanPhone, selectedCountry)) {
            alert(getPhoneErrorMessage(selectedCountry));
            return;
        }

        // CRITICAL: Different flow for India vs International
        if (selectedCountry === 'IN') {
            // Indian number: Send OTP for verification
            setLoading(true);
            try {
                if (!window.recaptchaVerifier) {
                    const element = document.getElementById('profile-recaptcha-container');
                    if (element) {
                        setupRecaptcha('profile-recaptcha-container');
                    }
                }

                const internationalPhone = formatToInternational(cleanPhone, selectedCountry);
                const result = await sendOTP(internationalPhone);
                setConfirmationResult(result);
                setStep('otp'); // Go to OTP verification step
            } catch (error: any) {
                console.error('Error sending OTP:', error);
                alert('Failed to send OTP. You can skip phone verification and add it later.');
            } finally {
                setLoading(false);
            }
        } else {
            // International number: Save directly without OTP verification
            const internationalPhone = formatToInternational(cleanPhone, selectedCountry);
            await saveGoogleProfile(internationalPhone);
        }
    };

    const saveGoogleProfile = async (phoneNumber: string | null) => {
        if (!googleUser) return;

        setLoading(true);
        try {
            const userDocRef = doc(db, 'users', googleUser.uid);
            const profileDocRef = doc(db, 'users', googleUser.uid, 'profile', 'data');

            const profileData = {
                uid: googleUser.uid,
                name: googleUser.displayName || '',
                displayName: googleUser.displayName || '',
                email: googleUser.email || '',
                phone: phoneNumber || null,
                photoURL: googleUser.photoURL || null,
                createdAt: new Date().toISOString(),
                lastActive: new Date().toISOString(),
                lastLogin: new Date(),
                totalProjects: 0
            };

            await setDoc(userDocRef, profileData, { merge: true });
            await setDoc(profileDocRef, profileData, { merge: true });

            onClose();
            navigate('/my-projects');
        } catch (error) {
            console.error('Error saving profile:', error);
            alert('Failed to save profile.');
        } finally {
            setLoading(false);
        }
    };

    const handleChangeNumber = () => {
        setStep(mode); // Go back to signin or signup
        setOtp('');
        setConfirmationResult(null);
    };

    const handleClose = () => {
        setMode('signup');
        setStep('signup');
        setName('');
        setEmail('');
        setPhoneNumber('');
        setOtp('');
        setConfirmationResult(null);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={handleClose}
            />

            {/* Modal Content */}
            <div className="relative bg-[#111] text-white rounded-2xl p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                {/* Close Button */}
                <button
                    onClick={handleClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors z-10"
                >
                    <X className="w-6 h-6" />
                </button>

                {step === 'signup' ? (
                    <>
                        {/* Sign Up Form */}
                        <h2 className="text-3xl font-bold text-center mb-2">Sign up</h2>
                        <p className="text-gray-400 text-center text-sm mb-8">
                            Create an account to save your progress and continue anytime
                        </p>

                        <form onSubmit={handleSendOTP} className="space-y-5">
                            {/* Name Field */}
                            <div>
                                <label className="block text-sm font-medium mb-2">Name</label>
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full px-4 py-3 bg-[#1a1a1a] border border-gray-700 rounded-lg focus:border-white focus:outline-none transition-colors text-white placeholder-gray-500"
                                    placeholder="Your Name"
                                />
                            </div>

                            {/* Email Field */}
                            <div>
                                <label className="block text-sm font-medium mb-2">Email</label>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full px-4 py-3 bg-[#1a1a1a] border border-gray-700 rounded-lg focus:border-white focus:outline-none transition-colors text-white placeholder-gray-500"
                                    placeholder="demo@gmail.com"
                                />
                            </div>

                            {/* Phone Number Field */}
                            <div>
                                <label className="block text-sm font-medium mb-2">Phone Number</label>
                                <div className="flex gap-2">
                                    {/* Country Selector */}
                                    <div className="relative">
                                        <select
                                            value={selectedCountry}
                                            onChange={(e) => {
                                                setSelectedCountry(e.target.value);
                                                setPhoneNumber('');
                                            }}
                                            className="appearance-none w-24 px-3 py-3 bg-[#1a1a1a] border border-gray-700 rounded-lg focus:border-white focus:outline-none transition-colors text-white cursor-pointer"
                                        >
                                            {Object.entries(PHONE_VALIDATION_RULES).map(([code, rule]) => (
                                                <option key={code} value={code}>
                                                    {COUNTRY_FLAGS[code]} {rule.code}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                    </div>

                                    {/* Phone Input */}
                                    <input
                                        type="tel"
                                        required
                                        value={phoneNumber}
                                        onChange={(e) => {
                                            const rule = PHONE_VALIDATION_RULES[selectedCountry];
                                            const val = e.target.value.replace(/\D/g, '').slice(0, rule?.maxLength || 10);
                                            setPhoneNumber(val);
                                        }}
                                        disabled={selectedCountry !== 'IN'}
                                        className="flex-1 px-4 py-3 bg-[#1a1a1a] border border-gray-700 rounded-lg focus:border-white focus:outline-none transition-colors text-white placeholder-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                        placeholder={PHONE_VALIDATION_RULES[selectedCountry]?.example || '1234567890'}
                                    />
                                </div>

                                {/* International User Warning */}
                                {selectedCountry !== 'IN' && (
                                    <div className="mt-3 p-3 bg-blue-900/30 border border-blue-700/50 rounded-lg">
                                        <p className="text-xs text-blue-300">
                                            📱 Mobile OTP verification is only available for Indian users. Please use <strong>Google Sign-Up</strong> below.
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Recaptcha Container */}
                            <div id="signup-recaptcha-container"></div>

                            {/* Send OTP Button */}
                            <button
                                type="submit"
                                disabled={loading || selectedCountry !== 'IN'}
                                className="w-full py-3 bg-white text-black rounded-full font-semibold hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Send OTP'}
                            </button>
                        </form>

                        {/* Sign In Link */}
                        <p className="text-center text-sm text-gray-400 mt-6">
                            Already have an account?{' '}
                            <button
                                onClick={() => {
                                    setMode('signin');
                                    setStep('signin');
                                }}
                                className="text-white underline hover:no-underline"
                            >
                                Sign in
                            </button>
                        </p>

                        {/* Divider */}
                        <div className="flex items-center gap-4 my-6">
                            <div className="flex-1 h-px bg-gray-700"></div>
                            <span className="text-sm text-gray-400">Or continue with</span>
                            <div className="flex-1 h-px bg-gray-700"></div>
                        </div>

                        {/* Google Sign-Up Button */}
                        <button
                            onClick={handleGoogleSignIn}
                            className="w-full py-3 bg-transparent border border-gray-700 rounded-full font-semibold hover:border-white transition-colors flex items-center justify-center gap-3"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                            </svg>
                            Sign up with Google
                        </button>
                    </>
                ) : step === 'signin' ? (
                    <>
                        {/* Sign In Form */}
                        <h2 className="text-3xl font-bold text-center mb-2">Welcome Back!</h2>
                        <p className="text-gray-400 text-center text-sm mb-8">
                            Log in to view your designs, budget, and project progress
                        </p>

                        <form onSubmit={handleSignIn} className="space-y-5">
                            {/* Phone Number Field */}
                            <div>
                                <label className="block text-sm font-medium mb-2">Mobile Number</label>
                                <div className="flex gap-2">
                                    {/* Country Selector */}
                                    <div className="relative">
                                        <select
                                            value={selectedCountry}
                                            onChange={(e) => {
                                                setSelectedCountry(e.target.value);
                                                setPhoneNumber('');
                                            }}
                                            className="appearance-none w-24 px-3 py-3 bg-[#1a1a1a] border border-gray-700 rounded-lg focus:border-white focus:outline-none transition-colors text-white cursor-pointer"
                                        >
                                            {Object.entries(PHONE_VALIDATION_RULES).map(([code, rule]) => (
                                                <option key={code} value={code}>
                                                    {COUNTRY_FLAGS[code]} {rule.code}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                    </div>

                                    {/* Phone Input */}
                                    <input
                                        type="tel"
                                        required
                                        value={phoneNumber}
                                        onChange={(e) => {
                                            const rule = PHONE_VALIDATION_RULES[selectedCountry];
                                            const val = e.target.value.replace(/\D/g, '').slice(0, rule?.maxLength || 10);
                                            setPhoneNumber(val);
                                        }}
                                        disabled={selectedCountry !== 'IN'}
                                        className="flex-1 px-4 py-3 bg-[#1a1a1a] border border-gray-700 rounded-lg focus:border-white focus:outline-none transition-colors text-white placeholder-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                        placeholder={PHONE_VALIDATION_RULES[selectedCountry]?.example || '1234567890'}
                                    />
                                </div>

                                {/* International User Warning */}
                                {selectedCountry !== 'IN' && (
                                    <div className="mt-3 p-3 bg-blue-900/30 border border-blue-700/50 rounded-lg">
                                        <p className="text-xs text-blue-300">
                                            📱 Mobile OTP sign-in is only available for Indian users. Please use <strong>Continue with Google</strong> below.
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Recaptcha Container */}
                            <div id="signin-recaptcha-container"></div>

                            {/* Continue Button */}
                            <button
                                type="submit"
                                disabled={loading || selectedCountry !== 'IN'}
                                className="w-full py-3 bg-white text-black rounded-full font-semibold hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Continue'}
                            </button>
                        </form>

                        {/* Sign Up Link */}
                        <p className="text-center text-sm text-gray-400 mt-6">
                            Do not have an account?{' '}
                            <button
                                onClick={() => {
                                    setMode('signup');
                                    setStep('signup');
                                }}
                                className="text-white underline hover:no-underline"
                            >
                                Sign up
                            </button>
                        </p>

                        {/* Divider */}
                        <div className="flex items-center gap-4 my-6">
                            <div className="flex-1 h-px bg-gray-700"></div>
                            <span className="text-sm text-gray-400">Or</span>
                            <div className="flex-1 h-px bg-gray-700"></div>
                        </div>

                        {/* Google Sign-In Button */}
                        <button
                            onClick={handleGoogleSignIn}
                            className="w-full py-3 bg-transparent border border-gray-700 rounded-full font-semibold hover:border-white transition-colors flex items-center justify-center gap-3"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                            </svg>
                            Continue with Google
                        </button>
                    </>
                ) : step === 'otp' ? (
                    <>
                        {/* OTP Verification */}
                        <h2 className="text-3xl font-bold text-center mb-2">
                            {mode === 'signin' ? 'Continue to sign in with OTP' : 'Verify your details'}
                        </h2>
                        <p className="text-gray-400 text-center text-sm mb-8">
                            Enter a 6-digit OTP sent to {maskPhoneNumber(formatToInternational(phoneNumber.replace(/\D/g, ''), selectedCountry))}
                        </p>

                        {/* OTP Input Boxes */}
                        <div className="mb-6">
                            <OTPInput
                                length={6}
                                value={otp}
                                onChange={setOtp}
                                disabled={loading}
                            />
                        </div>

                        {/* Verify Button */}
                        <button
                            onClick={handleVerifyOTP}
                            disabled={loading || otp.length !== 6}
                            className="w-full py-3 bg-white text-black rounded-full font-semibold hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mb-4"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Verify'}
                        </button>

                        {/* Change Number Link */}
                        <p className="text-center text-sm text-gray-400">
                            Unsure about the mobile number?{' '}
                            <button
                                onClick={handleChangeNumber}
                                className="text-white underline hover:no-underline"
                            >
                                Change
                            </button>
                        </p>
                    </>
                ) : step === 'complete_profile' ? (
                    <>
                        {/* Complete Profile - Google Users */}
                        <h2 className="text-3xl font-bold text-center mb-2">Complete your profile</h2>
                        <p className="text-gray-400 text-center text-sm mb-8">
                            Add your mobile number to complete your profile
                        </p>

                        <form onSubmit={handleCompleteProfile} className="space-y-5">
                            {/* Mobile Number Field */}
                            <div>
                                <label className="block text-sm font-medium mb-2">Mobile Number</label>
                                <div className="flex gap-2">
                                    {/* Country Selector */}
                                    <div className="relative">
                                        <select
                                            value={selectedCountry}
                                            onChange={(e) => {
                                                setSelectedCountry(e.target.value);
                                                setPhoneNumber('');
                                            }}
                                            className="appearance-none w-24 px-3 py-3 bg-[#1a1a1a] border border-gray-700 rounded-lg focus:border-white focus:outline-none transition-colors text-white cursor-pointer"
                                        >
                                            {Object.entries(PHONE_VALIDATION_RULES).map(([code, rule]) => (
                                                <option key={code} value={code}>
                                                    {COUNTRY_FLAGS[code]} {rule.code}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                    </div>

                                    {/* Phone Input */}
                                    <input
                                        type="tel"
                                        value={phoneNumber}
                                        onChange={(e) => {
                                            const rule = PHONE_VALIDATION_RULES[selectedCountry];
                                            const val = e.target.value.replace(/\D/g, '').slice(0, rule?.maxLength || 10);
                                            setPhoneNumber(val);
                                        }}
                                        className="flex-1 px-4 py-3 bg-[#1a1a1a] border border-gray-700 rounded-lg focus:border-white focus:outline-none transition-colors text-white placeholder-gray-500"
                                        placeholder={PHONE_VALIDATION_RULES[selectedCountry]?.example || '1234567890'}
                                    />
                                </div>

                                {/* International User Info */}
                                {selectedCountry !== 'IN' && (
                                    <div className="mt-3 p-3 bg-blue-900/30 border border-blue-700/50 rounded-lg">
                                        <p className="text-xs text-blue-300">
                                            ℹ️ International numbers will be saved without OTP verification.
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Recaptcha Container */}
                            <div id="profile-recaptcha-container"></div>

                            {/* Continue Button */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 bg-white text-black rounded-full font-semibold hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Continue'}
                            </button>

                            {/* Skip Option */}
                            <button
                                type="button"
                                onClick={() => saveGoogleProfile(null)}
                                disabled={loading}
                                className="w-full text-sm text-gray-400 hover:text-white transition-colors"
                            >
                                Skip for now
                            </button>
                        </form>
                    </>
                ) : null}
            </div>
        </div>
    );
};
