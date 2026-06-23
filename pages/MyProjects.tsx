import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useProject } from '../context/ProjectContext';
import { db } from '../src/firebase';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { Project } from '../types';
import { Loader2, ArrowRight, Smartphone } from 'lucide-react';
import { Button } from '../components/UI/Button';

import { TEMPLATES } from '../constants';

export const MyProjects = () => {
    const { user, loading: authLoading } = useAuth();
    const { loadProject } = useProject();
    const navigate = useNavigate();
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && !user) {
            navigate('/');
        }
    }, [user, authLoading, navigate]);

    useEffect(() => {
        const fetchProjects = async () => {
            if (!user) return;

            setLoading(true);
            try {
                // Fetch projects from 'projects' subcollection
                const projectsRef = collection(db, 'users', user.uid, 'projects');
                const snapshot = await getDocs(projectsRef);

                const loadedProjects: Project[] = [];
                snapshot.forEach(doc => {
                    // Exclude the specific auto-save document from the list to prevent duplicates
                    if (doc.id === 'current-project') return;

                    const data = doc.data() as Project;
                    loadedProjects.push({ ...data, id: doc.id });
                });

                // Sort by lastModified descending
                loadedProjects.sort((a, b) => {
                    const dateA = new Date((a as any).lastModified || 0).getTime();
                    const dateB = new Date((b as any).lastModified || 0).getTime();
                    return dateB - dateA;
                });

                setProjects(loadedProjects);
            } catch (error) {
                console.error("Error fetching projects:", error);
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchProjects();
        }
    }, [user]);

    const handleContinueProject = (projectData: Project) => {
        if (loadProject) {
            loadProject(projectData);
            navigate('/customizer');
        }
    };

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
        if ((proj.templateData as any)?.tier) return (proj.templateData as any).tier;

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

    // Helper to format currency
    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
    };

    if (authLoading || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-black">
                <Loader2 className="w-8 h-8 animate-spin text-white/50" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black text-white pb-20 font-sans flex flex-col">
            <div className="container mx-auto w-full px-6 pt-8">
                <div className="w-full flex items-center justify-between mb-8">
                    <h1 className="w-full text-3xl font-light text-white text-center">My Projects</h1>
                </div>

                {projects.length === 0 ? (
                    <div className="text-center py-20 rounded-2xl border border-white/10 bg-[#111]">
                        <Smartphone className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                        <h3 className="text-xl font-light text-white mb-2">No projects yet</h3>
                        <p className="text-gray-400 mb-6 font-light">Start designing your dream home today.</p>
                        <Button
                            onClick={() => navigate('/')}
                            className="bg-white text-black hover:bg-gray-200"
                        >
                            Start New Project
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
                        {projects.map((proj) => (
                            <div
                                key={proj.id}
                                onClick={() => handleContinueProject(proj)}
                                className="group relative w-full aspect-[10/9] [@media(min-width:450px)]:aspect-[16/9] rounded-2xl overflow-hidden cursor-pointer border border-white/10 bg-[#111]"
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
                                                {proj.totals?.grandTotal ? formatCurrency(proj.totals.grandTotal) : formatCurrency(1534949)}
                                            </p>
                                            <p className="text-xs text-gray-500 font-light mt-1">
                                                {(proj as any).lastModified ? `Edited ${new Date((proj as any).lastModified).toLocaleDateString()}` : 'Edited 2d ago'}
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
            </div>
        </div>
    );
};
