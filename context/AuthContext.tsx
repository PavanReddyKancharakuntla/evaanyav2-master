import React, { createContext, useContext, useEffect, useState } from 'react';
import {
    RecaptchaVerifier,
    signInWithPhoneNumber,
    signOut,
    onAuthStateChanged,
    User,
    ConfirmationResult,
    GoogleAuthProvider,
    signInWithPopup,
    updateProfile,
    setPersistence,
    browserLocalPersistence
} from 'firebase/auth';
import { auth, db } from '../src/firebase';
import { doc, setDoc, getDoc, collection, getDocs, query, where, writeBatch } from 'firebase/firestore';
import { UserProfile } from '../types';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    setupRecaptcha: (elementId: string) => void;
    clearRecaptcha: () => void;
    sendOTP: (phoneNumber: string) => Promise<ConfirmationResult>;
    verifyOTP: (confirmationResult: ConfirmationResult, otp: string) => Promise<User>;
    loginWithGoogle: () => Promise<User>;
    logout: () => Promise<void>;
    updateUserProfile: (displayName: string, photoURL: string | null) => Promise<void>;
    completePhoneProfile: (name: string, email: string) => Promise<void>;
    mergeAccounts: (currentUid: string, existingUid: string) => Promise<void>;
    checkForExistingAccount: (email: string, phone: string) => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Set Firebase Auth persistence to remember login
        setPersistence(auth, browserLocalPersistence).catch((error) => {
            console.error('Error setting persistence:', error);
        });

        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            setUser(currentUser);
            setLoading(false);

            if (currentUser) {
                // 🛠️ FOR TESTING: Print Token for Postman
                console.log("%c👤 YOUR_USER_ID (UID):", "color: #00aaff; font-size: 14px; font-weight: bold;");
                console.log(currentUser.uid);

                currentUser.getIdToken().then(token => {
                    console.log("%c🔥 YOUR_POSTMAN_AUTH_TOKEN (Copy below):", "color: #ffaa00; font-size: 14px; font-weight: bold;");
                    console.log(token);
                });

                try {
                    const profileRef = doc(db, 'users', currentUser.uid, 'profile', 'data');
                    const profileSnap = await getDoc(profileRef);
                    const now = new Date().toISOString();

                    // Count user's projects
                    const projectsRef = collection(db, 'users', currentUser.uid, 'projects');
                    const projectsSnap = await getDocs(projectsRef);
                    const projectCount = projectsSnap.docs.filter(d => d.id !== 'current-project').length;

                    if (profileSnap.exists()) {
                        // Update existing profile
                        await setDoc(profileRef, {
                            lastActive: now,
                            totalProjects: projectCount
                        }, { merge: true });
                    } else {
                        // Create new profile
                        const newProfile: UserProfile = {
                            uid: currentUser.uid,
                            email: currentUser.email,
                            phone: currentUser.phoneNumber,
                            displayName: currentUser.displayName,
                            photoURL: currentUser.photoURL,
                            createdAt: now,
                            lastActive: now,
                            totalProjects: projectCount
                        };
                        await setDoc(profileRef, newProfile);
                    }
                } catch (error) {
                    console.error('Error updating user profile:', error);
                }
            }
        });

        return () => unsubscribe();
    }, []);

    const setupRecaptcha = (elementId: string) => {
        // Always reset if we're setting up again, as the DOM element might have changed
        if (window.recaptchaVerifier) {
            try {
                window.recaptchaVerifier.clear();
            } catch (e) {
                console.warn('Error clearing recaptcha', e);
            }
        }

        window.recaptchaVerifier = new RecaptchaVerifier(auth, elementId, {
            'size': 'invisible',
            'callback': () => {
                // reCAPTCHA solved, allow signInWithPhoneNumber.
            }
        });
    };

    const clearRecaptcha = () => {
        if (window.recaptchaVerifier) {
            try {
                window.recaptchaVerifier.clear();
            } catch (e) {
                console.warn('Error clearing recaptcha', e);
            }
            // We can't actually delete the property if it's strictly typed on window, but we can set to any/null?
            // Since our type def says RecaptchaVerifier, we might need to adjust or just ignore.
            // Let's just assume we re-init every time.
            // Actually, we should allow null assignment in the type def.
            (window as any).recaptchaVerifier = null;
        }
    };

    const sendOTP = async (phoneNumber: string): Promise<ConfirmationResult> => {
        if (!window.recaptchaVerifier) {
            throw new Error('Recaptcha verification not initialized');
        }

        try {
            return await signInWithPhoneNumber(auth, phoneNumber, window.recaptchaVerifier);
        } catch (e) {
            console.error('signInWithPhoneNumber failed', e);
            throw e;
        }
    };

    const verifyOTP = async (confirmationResult: ConfirmationResult, otp: string): Promise<User> => {
        const result = await confirmationResult.confirm(otp);
        return result.user;
    };

    const logout = async () => {
        await signOut(auth);
    };

    const loginWithGoogle = async (): Promise<User> => {
        const provider = new GoogleAuthProvider();
        // Force popup mode (prevent redirect)
        provider.setCustomParameters({
            prompt: 'select_account'
        });

        try {
            const result = await signInWithPopup(auth, provider);
            return result.user;
        } catch (error: any) {
            console.error('Google Sign In Error:', error);

            // Handle popup blocked error
            if (error.code === 'auth/popup-blocked') {
                alert('Popup was blocked by your browser. Please allow popups for this site and try again.');
            } else if (error.code === 'auth/popup-closed-by-user') {
                console.log('User closed the popup');
            }

            throw error;
        }
    };

    const updateUserProfile = async (displayName: string, photoURL: string | null) => {
        if (!auth.currentUser) throw new Error('No user logged in');

        // 1. Update Firebase Auth Profile
        // @ts-ignore - Some Firebase versions need import { updateProfile } from 'firebase/auth'
        await updateProfile(auth.currentUser, {
            displayName,
            photoURL
        });

        // 2. Update Local State (triggers re-render)
        setUser({ ...auth.currentUser, displayName, photoURL });

        // 3. Update Firestore (both locations for Admin Panel compatibility)
        try {
            // Update profile subcollection
            const profileRef = doc(db, 'users', auth.currentUser.uid, 'profile', 'data');
            await setDoc(profileRef, {
                displayName,
                photoURL,
                lastActive: new Date().toISOString()
            }, { merge: true });

            // Update main user document (for Admin Panel)
            const userRef = doc(db, 'users', auth.currentUser.uid);
            await setDoc(userRef, {
                name: displayName
            }, { merge: true });
        } catch (error) {
            console.error("Error updating Firestore profile:", error);
            // Non-blocking, Auth is the source of truth for UI predominantly
        }
    };

    // Complete profile after phone OTP verification
    const completePhoneProfile = async (name: string, email: string) => {
        if (!auth.currentUser) throw new Error('No user logged in');

        try {
            // 1. Update Firebase Auth profile
            await updateProfile(auth.currentUser, {
                displayName: name
            });

            // 2. Get phone number from current user
            const phone = auth.currentUser.phoneNumber || '';

            // 3. Check for existing account with same email+phone
            const existingUid = await checkForExistingAccount(email, phone);

            if (existingUid && existingUid !== auth.currentUser.uid) {
                // Merge accounts
                console.log('Found existing account, merging...');
                await mergeAccounts(auth.currentUser.uid, existingUid);
            }

            // 4. Create/update main user document
            const userRef = doc(db, 'users', auth.currentUser.uid);
            await setDoc(userRef, {
                name,
                email,
                phone,
                lastLogin: new Date()
            }, { merge: true });

            // 5. Create/update profile subcollection
            const profileRef = doc(db, 'users', auth.currentUser.uid, 'profile', 'data');
            await setDoc(profileRef, {
                displayName: name,
                email,
                phone,
                createdAt: new Date().toISOString(),
                lastActive: new Date().toISOString()
            }, { merge: true });

            // 6. Update local state
            setUser({ ...auth.currentUser, displayName: name });

            console.log('Profile completed successfully');
        } catch (error) {
            console.error('Error completing profile:', error);
            throw error;
        }
    };

    // Check for existing account with matching email and phone
    const checkForExistingAccount = async (email: string, phone: string): Promise<string | null> => {
        try {
            const usersRef = collection(db, 'users');
            const q = query(
                usersRef,
                where('email', '==', email),
                where('phone', '==', phone)
            );

            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                // Return the first matching UID
                return querySnapshot.docs[0].id;
            }

            return null;
        } catch (error) {
            console.error('Error checking for existing account:', error);
            return null;
        }
    };

    // Merge two accounts (copy projects from existing to current)
    const mergeAccounts = async (currentUid: string, existingUid: string) => {
        try {
            console.log(`Merging accounts: ${existingUid} → ${currentUid}`);

            // 1. Get all projects from existing account
            const existingProjectsRef = collection(db, 'users', existingUid, 'projects');
            const existingProjectsSnap = await getDocs(existingProjectsRef);

            if (existingProjectsSnap.empty) {
                console.log('No projects to merge');
                return;
            }

            // 2. Copy projects to current account using batch
            const batch = writeBatch(db);
            let copiedCount = 0;

            existingProjectsSnap.docs.forEach(projectDoc => {
                // Skip current-project (it's a draft)
                if (projectDoc.id === 'current-project') return;

                const newProjectRef = doc(db, 'users', currentUid, 'projects', projectDoc.id);
                batch.set(newProjectRef, projectDoc.data());
                copiedCount++;
            });

            // 3. Mark old account as merged
            const oldUserRef = doc(db, 'users', existingUid);
            batch.update(oldUserRef, {
                merged: true,
                mergedInto: currentUid,
                mergedAt: new Date().toISOString()
            });

            // 4. Add merge history to new account
            const newUserRef = doc(db, 'users', currentUid);
            batch.update(newUserRef, {
                mergedFrom: [existingUid]
            });

            // 5. Commit batch
            await batch.commit();

            console.log(`Successfully merged ${copiedCount} projects from ${existingUid} to ${currentUid}`);
        } catch (error) {
            console.error('Error merging accounts:', error);
            throw error;
        }
    };

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            setupRecaptcha,
            clearRecaptcha,
            sendOTP,
            verifyOTP,
            loginWithGoogle,
            logout,
            updateUserProfile,
            completePhoneProfile,
            mergeAccounts,
            checkForExistingAccount
        }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

// Add types for window object
declare global {
    interface Window {
        recaptchaVerifier: RecaptchaVerifier | null;
    }
}
