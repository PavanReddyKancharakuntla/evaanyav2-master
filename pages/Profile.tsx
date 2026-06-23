import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Edit2, ArrowRight, LogOut, Loader2, Camera, X, Check, Trash2 } from 'lucide-react';
import { doc, getDoc, collection, getDocs } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../src/firebase';
import { useProject } from '../context/ProjectContext';
import { Project } from '../types';
import { TEMPLATES } from '../constants';

export const Profile = () => {
    const { user, logout, updateUserProfile } = useAuth();
    const navigate = useNavigate();
    const [userData, setUserData] = useState<any>(null);
    const { loadProject, project } = useProject();
    const [projects, setProjects] = useState<Project[]>([]);
    const [loadingProjects, setLoadingProjects] = useState(true);

    // Edit State
    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState('');
    const [editPhotoFile, setEditPhotoFile] = useState<File | null>(null);
    const [previewPhotoUrl, setPreviewPhotoUrl] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const fetchUserData = async () => {
            if (user) {
                const userDoc = await getDoc(doc(db, 'users', user.uid));
                if (userDoc.exists()) {
                    setUserData(userDoc.data());
                }
                setEditName(user.displayName || '');
                setPreviewPhotoUrl(user.photoURL || null);
            }
        };

        const fetchProjects = async () => {
            if (!user) return;
            setLoadingProjects(true);
            try {
                const projectsRef = collection(db, 'users', user.uid, 'projects');
                const snapshot = await getDocs(projectsRef);
                const loadedProjects: Project[] = [];
                snapshot.forEach(doc => {
                    if (doc.id === 'current-project') return;
                    const data = doc.data() as Project;
                    loadedProjects.push({ ...data, id: doc.id });
                });

                loadedProjects.sort((a, b) => {
                    const dateA = new Date((a as any).lastModified || 0).getTime();
                    const dateB = new Date((b as any).lastModified || 0).getTime();
                    return dateB - dateA;
                });

                setProjects(loadedProjects);
            } catch (error) {
                console.error("Error fetching projects:", error);
            } finally {
                setLoadingProjects(false);
            }
        };

        fetchUserData();
        fetchProjects();
    }, [user]);

    const handleContinueProject = (projectData: Project) => {
        if (loadProject) {
            loadProject(projectData);
            navigate('/customizer');
        }
    };

    // Edit Handlers
    const handleEditToggle = () => {
        if (isEditing) {
            // Cancel Logic
            setEditName(user?.displayName || '');
            setEditPhotoFile(null);
            setPreviewPhotoUrl(user?.photoURL || null);
            setIsEditing(false);
        } else {
            setIsEditing(true);
        }
    };

    const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setEditPhotoFile(file);
            setPreviewPhotoUrl(URL.createObjectURL(file));
        }
    };

    const handleRemovePhoto = () => {
        setEditPhotoFile(null);
        setPreviewPhotoUrl(null); // Will result in default initiaal avatar
    };

    const handleSaveProfile = async () => {
        if (!user) return;
        setIsSaving(true);
        try {
            let finalPhotoUrl = user.photoURL;

            // 1. Upload new photo if selected
            if (editPhotoFile) {
                const storageRef = ref(storage, `user-profiles/${user.uid}/${Date.now()}_${editPhotoFile.name}`);
                await uploadBytes(storageRef, editPhotoFile);
                finalPhotoUrl = await getDownloadURL(storageRef);
            } else if (previewPhotoUrl === null && user.photoURL) {
                // Photo was removed
                finalPhotoUrl = null;
            }

            // 2. Update via Auth Context (Auth + Firestore)
            await updateUserProfile(editName, finalPhotoUrl);

            setIsEditing(false);
            // Cleanup object URL
            if (previewPhotoUrl && previewPhotoUrl.startsWith('blob:')) {
                URL.revokeObjectURL(previewPhotoUrl);
            }
        } catch (error) {
            console.error("Failed to update profile", error);
            alert("Failed to update profile. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    if (!user) return null;

    // Helper to format currency
    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
    };

    // Dynamic Helpers for Project Display
    const getTemplateName = (proj: Project) => {
        // 1. Try saved templateData (most accurate for DB templates)
        if (proj.templateData?.name) return proj.templateData.name;

        // 2. Fallback to hardcoded templates if ID matches (for legacy projects)
        if (proj.selectedTemplateId) {
            const t = TEMPLATES.find(template => template.id === proj.selectedTemplateId);
            if (t) return t.name;
        }

        return 'Custom Project';
    };

    const getTierName = (proj: Project) => {
        // 1. Try saved tier (if we start saving it in templateData)
        // @ts-ignore
        if (proj.templateData?.tier) return proj.templateData.tier;

        // 2. Try hardcoded template tier
        if (proj.selectedTemplateId) {
            const t = TEMPLATES.find(template => template.id === proj.selectedTemplateId);
            if (t?.tier) return t.tier;
        }

        // 3. Fallback based on budget
        const budget = proj.budget || 0;
        if (budget < 1400000) return 'Element';
        if (budget < 1800000) return 'Signature';
        return 'Bespoke';
    };

    return (
        <div className="min-h-screen bg-black text-white pb-20 font-sans flex flex-col">

            <div className="container mx-auto w-full">
                {/* Cover Image Banner */}
                <div className="relative h-64 md:h-[350px] w-full pt-6 px-2 lg:px-12">
                    <div className="relative h-full w-full rounded-2xl overflow-hidden">
                        <picture>
                            <source media="(min-width: 1024px)" srcSet="/asbl-large.jpg" />
                            <source media="(min-width: 640px)" srcSet="/asbl-medium.jpg" />
                            <img
                                src="/asbl-small.jpg"
                                alt="ASBL Spectra"
                                className="w-full h-full object-cover object-bottom"
                            />
                        </picture>
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                    </div>
                </div>

                <div className="px-2 lg:px-12">
                    {/* Profile Header (Edit Mode) */}
                    <div className="relative -mt-16 mb-16 flex flex-col md:flex-row items-start md:items-end gap-3 pl-2 md:pl-6">
                        {/* Avatar */}
                        <div className="relative z-10 rounded-full p-1 bg-black group">
                            <div className="w-30 h-30 md:w-36 md:h-36 rounded-full overflow-hidden border-4 border-[#111] bg-gray-800 relative">
                                {previewPhotoUrl ? (
                                    <img
                                        src={previewPhotoUrl}
                                        alt="Preview"
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            // Hide the broken image and show the letter avatar instead
                                            (e.target as HTMLImageElement).style.display = 'none';
                                            const parent = (e.target as HTMLImageElement).parentElement;
                                            const initial = editName ? editName[0].toUpperCase() : (user.displayName ? user.displayName[0].toUpperCase() : 'U');
                                            if (parent) {
                                                parent.innerHTML = `<div class="w-full h-full flex items-center justify-center bg-gray-900 text-white text-4xl font-light">${initial}</div>`;
                                            }
                                        }}
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-gray-900 text-white text-4xl font-light">
                                        {editName ? editName[0].toUpperCase() : (user.displayName ? user.displayName[0].toUpperCase() : 'U')}
                                    </div>
                                )}

                                {/* Edit Mode Overlay */}
                                {isEditing && (
                                    <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                        onClick={() => fileInputRef.current?.click()}>
                                        <Camera className="w-8 h-8 text-white" />
                                        <span className="text-xs text-white font-medium">Change</span>
                                    </div>
                                )}
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handlePhotoSelect}
                                />
                            </div>

                            {/* Remove Photo Button (Only in Edit Mode and if photo exists) */}
                            {isEditing && previewPhotoUrl && (
                                <button
                                    onClick={handleRemovePhoto}
                                    className="absolute bottom-1 right-1 bg-red-500 p-1.5 rounded-full text-white shadow-lg hover:bg-red-600 transition-colors z-20"
                                    title="Remove Photo"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            )}
                        </div>

                        {/* User Info & Actions */}
                        <div className="flex-1 pl-3 md:pl-0 md:pb-3 w-full">
                            <div className="flex flex-row items-center justify-between gap-4">
                                <div className="w-full max-w-lg">
                                    {isEditing ? (
                                        <div className="mb-2">
                                            <input
                                                type="text"
                                                value={editName}
                                                onChange={(e) => setEditName(e.target.value)}
                                                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-2xl md:text-3xl font-light text-white focus:outline-none focus:border-white/50"
                                                placeholder="Enter your name"
                                            />
                                        </div>
                                    ) : (
                                        <h1 className="text-3xl md:text-4xl font-light tracking-tight text-white mb-2">
                                            {user.displayName || 'User Name'}
                                        </h1>
                                    )}

                                    <div className="space-y-1">
                                        <p className="text-lg text-white font-medium">ASBL Spectra</p>
                                        <p className="text-gray-400 text-sm font-light">
                                            {project.areaRange ? project.areaRange.replace('sq.ft', 'sft') : '1980 sft'} | {project.orientation || 'East Facing'} | {project.homeType || 'Type 1'}
                                        </p>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex items-center gap-2">
                                    {isEditing ? (
                                        <>
                                            <button
                                                onClick={handleEditToggle} // Cancel
                                                className="flex items-center gap-2 px-4 py-2 rounded-full border border-red-500/50 bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors text-sm font-medium"
                                                disabled={isSaving}
                                            >
                                                <X className="w-4 h-4" />
                                                <span className="hidden md:inline">Cancel</span>
                                            </button>
                                            <button
                                                onClick={handleSaveProfile}
                                                className="flex items-center gap-2 px-6 py-2 rounded-full bg-white text-black hover:bg-gray-200 transition-colors text-sm font-medium disabled:opacity-50"
                                                disabled={isSaving}
                                            >
                                                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                                                <span>Save</span>
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            onClick={handleEditToggle}
                                            className="flex items-center gap-2 px-5 py-2 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 transition-colors text-sm font-medium whitespace-nowrap"
                                        >
                                            <Edit2 className="w-3.5 h-3.5" />
                                            <span>Edit Profile</span>
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contact Details Section (Read Only with Visual Cue) */}
                    <div className="mb-12">
                        <div className="flex items-center gap-3 mb-5">
                            <h2 className="text-2xl md:text-3xl font-light text-white">Contact Details</h2>
                            {isEditing && (
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider px-2 py-1 bg-white/5 rounded">
                                    Read Only
                                </span>
                            )}
                        </div>
                        <div className="flex flex-col md:flex-row gap-4 md:gap-30">
                            <div className={`space-y-1 ${isEditing ? 'opacity-60 grayscale' : ''} transition-all`}>
                                <p className="text-sm text-gray-400 font-light flex items-center gap-2">
                                    Mobile Number
                                    {isEditing && <span className="text-[10px] text-gray-600">(Cannot change)</span>}
                                </p>
                                <p className="text-lg text-white font-light">{userData?.phone || user.phoneNumber || 'Not provided'}</p>
                            </div>
                            <div className={`space-y-1 ${isEditing ? 'opacity-60 grayscale' : ''} transition-all`}>
                                <p className="text-sm text-gray-400 font-light flex items-center gap-2">
                                    Email Address
                                    {isEditing && <span className="text-[10px] text-gray-600">(Cannot change)</span>}
                                </p>
                                <p className="text-lg text-white font-light">{user.email}</p>
                            </div>
                        </div>
                    </div>

                    {/* My Projects Section */}
                    <div className="mb-12 w-full">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-3xl font-light text-white">My projects</h2>
                        </div>

                        {loadingProjects ? (
                            <div className="flex items-center justify-center py-20">
                                <Loader2 className="w-8 h-8 animate-spin text-white/50" />
                            </div>
                        ) : projects.length === 0 ? (
                            <div className="text-center py-20 rounded-2xl border border-white/10 bg-[#111]">
                                <h3 className="text-xl font-light text-white mb-2">No projects yet</h3>
                                <p className="text-gray-400 mb-6 font-light">Start designing your dream home today.</p>
                                <button
                                    onClick={() => navigate('/')}
                                    className="px-6 py-2 rounded-full bg-white text-black font-medium hover:bg-gray-200 transition-colors"
                                >
                                    Start New Project
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
                                {projects.map((proj) => (
                                    <div
                                        key={proj.id}
                                        onClick={() => handleContinueProject(proj)}
                                        className="group relative w-full aspect-[1/1] md:aspect-[16/9] rounded-2xl overflow-hidden cursor-pointer border border-white/10 bg-[#111]"
                                    >
                                        <img
                                            src="/signature-budget.png"
                                            alt="Project Preview"
                                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent pointer-events-none" />

                                        <div className="absolute bottom-0 left-0 w-full p-6 md:p-8 flex items-end justify-between">
                                            <div className="space-y-3">
                                                <span className="inline-block text-[10px] tracking-[0.2em] font-medium text-white/80 uppercase bg-black/30 px-2 py-1 rounded backdrop-blur-sm border border-white/10">
                                                    {getTierName(proj)}
                                                </span>
                                                <div>
                                                    <h3 className="text-2xl md:text-3xl font-light tracking-tight text-white mb-1">
                                                        {getTemplateName(proj)}
                                                    </h3>
                                                    <p className="text-gray-300 text-sm font-light">
                                                        {proj.areaRange ? proj.areaRange.replace('sq.ft', 'sft') : '1980 sft'} {proj.orientation ? proj.orientation.split(' ')[0] : 'East'}, {proj.homeType || 'Type 1'}
                                                    </p>
                                                    <p className="text-white font-medium text-lg mt-1">
                                                        {proj.totals?.grandTotal ? formatCurrency(proj.totals.grandTotal) : formatCurrency(0)}
                                                    </p>
                                                    <p className="text-xs text-gray-500 font-light mt-1">
                                                        {(proj as any).lastModified ? `Edited ${new Date((proj as any).lastModified).toLocaleDateString()}` : 'Active'}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="hidden md:flex items-center gap-2 text-white/50 group-hover:text-white transition-colors text-xs font-medium mb-1">
                                                <span>Continue Customizing</span>
                                                <ArrowRight className="w-3.5 h-3.5" />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Logout Button (Visible only on Small/Mobile screens) */}
                        <div className="block md:hidden mt-12 w-full">
                            <button
                                onClick={logout}
                                className="w-full py-4 rounded-full border border-white/10 bg-[#111] hover:bg-white/5 text-red-500 hover:text-red-400 transition-all flex items-center justify-center gap-2 font-medium"
                            >
                                <LogOut className="w-4 h-4" />
                                <span>Logout</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
