import React, { useState, useEffect } from 'react';
import { useProject } from '../context/ProjectContext';
import { useNavigate } from 'react-router-dom';
import { ROOM_IMAGES, TEMPLATES, getProductsByRoom, generateRoomPreviewImage } from '../constants';
import { useRoomConfig } from '../hooks/useRoomConfig';
import { useTemplateProducts, useTemplate } from '../hooks/useTemplates';
import { generateQuotationPDF } from '../utils/pdfGenerator';
import { useAuth } from '@/context/AuthContext';

// Components
import { BudgetWarningModal, CheckoutSuccessModal, SaveSuccessModal } from '../components/Customizer/Shared/Modals';
import { MobilePreview } from '../components/Customizer/Mobile/MobilePreview';
import { MobileCategoryList } from '../components/Customizer/Mobile/MobileCategoryList';
import { MobileCategoryDetail } from '../components/Customizer/Mobile/MobileCategoryDetail';

import { DesktopInfoBar } from '../components/Customizer/Desktop/DesktopInfoBar';
import { DesktopRoomTabs } from '../components/Customizer/Desktop/DesktopRoomTabs';
import { DesktopCategoryCard } from '../components/Customizer/Desktop/DesktopCategoryCard';

const LEGACY_ROOM_NAMES: Record<string, string> = {
    'Master Bedroom': 'Master Bed Room',
    "Children's Bedroom": 'Children Bed Room',
    'Guest Bedroom': 'Guest Bed Room'
};

export const Customizer = () => {
    const {
        project,
        updateItemVariant,
        toggleItemSelection,
        budgetWarning,
        acceptNewBudget,
        revertLastChange,
        saveProject,
        trackPdfDownload,
        trackWhatsAppClick
    } = useProject();
    const navigate = useNavigate();

    const { user } = useAuth();
    const { displayName, email, phoneNumber } = user || {};

    // Fetch room configurations from Firestore
    const { rooms: dynamicRooms, categories: roomCategoryConfig } = useRoomConfig();
    const roomTabs = dynamicRooms.map(room => ({ label: room, value: room }));

    // Fetch products from Firestore for the selected template
    const { products: firestoreProducts } = useTemplateProducts(project.selectedTemplateId);

    // Fetch live template data (for images) to handle Admin updates immediately
    const { template: liveTemplate } = useTemplate(project.selectedTemplateId);

    // Check authentication for shared URLs
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.hash.split('?')[1]);
        const sharedTemplateId = urlParams.get('templateId');

        // If user is not logged in and URL has templateId, redirect to Results page
        // The Results page will handle authentication and then redirect back here
        if (!user && sharedTemplateId) {
            console.log('User not authenticated, redirecting to Results page...');
            navigate(`/results?templateId=${sharedTemplateId}`);
        }
    }, [user, navigate]);


    const [activeRoom, setActiveRoom] = useState('Living Room');
    const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
    const [showCheckoutSuccess, setShowCheckoutSuccess] = useState(false);
    const [showSaveSuccess, setShowSaveSuccess] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [previewImage, setPreviewImage] = useState<string | null>(null);

    // Scroll to top when switching rooms
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [activeRoom]);



    // Get room image: Prefer LIVE template data, then Project snapshot, then fallback
    const getRoomImage = (room: string): string => {
        // 1. Try LIVE data (New room name)
        if (liveTemplate?.roomImages?.[room]) {
            return liveTemplate.roomImages[room];
        }
        // 2. Try LIVE data (Legacy room name)
        const legacyName = LEGACY_ROOM_NAMES[room];
        if (legacyName && liveTemplate?.roomImages?.[legacyName]) {
            return liveTemplate.roomImages[legacyName];
        }

        // 3. Try Project snapshot (New room name)
        if (project.templateData?.roomImages?.[room]) {
            return project.templateData.roomImages[room];
        }
        // 4. Try Project snapshot (Legacy room name)
        if (legacyName && project.templateData?.roomImages?.[legacyName]) {
            return project.templateData.roomImages[legacyName];
        }

        // 5. Fallback to constant template images
        const fallbackTemplate = ROOM_IMAGES.find(t => t.templateId === project.selectedTemplateId);
        return fallbackTemplate?.rooms[room] || '/renders/placeholder.png';
    };

    // Get category image from Firestore templateData (Case Insensitive)
    const getCategoryImage = (room: string, category: string): string | null => {
        if (!category) return null;

        // Helper to find key case-insensitively
        const findKey = (obj: Record<string, any>, target: string) => {
            if (!obj) return null;
            if (obj[target]) return target; // Exact match
            return Object.keys(obj).find(k => k.toLowerCase() === target.toLowerCase()); // Case-insensitive match
        };

        const legacyName = LEGACY_ROOM_NAMES[room];

        // 1. Try LIVE data
        if (liveTemplate?.categoryImages) {
            // New room name
            if (liveTemplate.categoryImages[room]) {
                const key = findKey(liveTemplate.categoryImages[room], category);
                if (key) return liveTemplate.categoryImages[room][key];
            }
            // Legacy room name
            if (legacyName && liveTemplate.categoryImages[legacyName]) {
                const key = findKey(liveTemplate.categoryImages[legacyName], category);
                if (key) return liveTemplate.categoryImages[legacyName][key];
            }
        }

        // 2. Try Project Snapshot
        if (project.templateData?.categoryImages) {
            // New room name
            if (project.templateData.categoryImages[room]) {
                const matchedKey = findKey(project.templateData.categoryImages[room], category);
                if (matchedKey) return project.templateData.categoryImages[room][matchedKey];
            }

            // Legacy room name
            if (legacyName && project.templateData.categoryImages[legacyName]) {
                const matchedKey = findKey(project.templateData.categoryImages[legacyName], category);
                if (matchedKey) return project.templateData.categoryImages[legacyName][matchedKey];
            }
        }

        return null;
    };

    // Reset expanded category when room changes
    useEffect(() => {
        setExpandedCategory(null);
    }, [activeRoom]);

    // Update preview image based on room - prefer Firestore images
    useEffect(() => {
        if (expandedCategory) return;

        // Use the smart getter which checks live data first
        const roomImg = getRoomImage(activeRoom);
        // Only set preview if we have a valid configured image (not placeholder unless forced)
        // Actually getRoomImage returns placeholder if missing. That's fine.

        // Logic for old fallback generation ONLY if getRoomImage returns placeholder/nothing specific?
        // Current logic:
        if (project.templateData?.roomImages?.[activeRoom] || liveTemplate?.roomImages?.[activeRoom]) {
            setPreviewImage(roomImg);
            return;
        }

        // Fallback generation for old templates
        const currentSelections = {
            tvUnitVariant: 'Open Box',
            tvWallPanellingVariant: null as string | null,
            hasLedge: false,
            hasTexturePaint: false
        };

        const tvWallItems = project.items.filter(item => item.category === 'TV Wall' && item.qty > 0);
        if (tvWallItems.length > 0) {
            const tvUnitItem = tvWallItems.find(item => item.name === 'TV Unit');
            const panellingItem = tvWallItems.find(item => item.name === 'TV Wall Panelling');
            const ledgeItem = tvWallItems.find(item => item.name === 'Ledge');
            const paintItem = tvWallItems.find(item => item.name === 'Texture Paint');

            currentSelections.tvUnitVariant = tvUnitItem?.variantName || 'Open Box';
            currentSelections.tvWallPanellingVariant = panellingItem?.variantName || null;
            currentSelections.hasLedge = !!ledgeItem;
            currentSelections.hasTexturePaint = !!paintItem;
        }

        const imageUrl = generateRoomPreviewImage(
            project.selectedTemplateId || '',
            activeRoom,
            currentSelections
        );

        setPreviewImage(imageUrl);
    }, [project.items, activeRoom, project.selectedTemplateId, project.templateData, liveTemplate, expandedCategory]);

    const templateName = project.templateData?.name || TEMPLATES.find(t => t.id === project.selectedTemplateId)?.name || 'Custom Project';
    const templateDescription = project.templateData?.description || TEMPLATES.find(t => t.id === project.selectedTemplateId)?.description || 'Customize your personal space.';

    // Get tier name based on budget if not explicitly defined
    const getTierFromBudget = (amount: number) => {
        if (!amount || amount === 0) return 'ELEMENT';
        if (amount < 1400000) return 'Element'; // Less than 14 Lakhs
        if (amount < 1800000) return 'Signature'; // 14 Lakhs - 18 Lakhs
        return 'Bespoke'; // 18 Lakhs+
    };

    // Get tier name with fallback - tries ID first, then Name match, then Budget
    const tierName =
        (project.templateData as any)?.tier ||
        TEMPLATES.find(t => t.id === project.selectedTemplateId)?.tier ||
        TEMPLATES.find(t => t.name === templateName)?.tier ||
        getTierFromBudget(project.budget);

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
    };

    const roomTotal = project.items
        .filter(item => item.room === activeRoom)
        .reduce((sum, item) => sum + (item.unitPrice * item.qty), 0);

    const selectedItemsCount = project.items.filter(i => i.room === activeRoom && i.qty > 0).length;

    if (!project.selectedTemplateId) {
        return <div className="p-10 text-center">No template selected. <a href="/" className="underline">Go back</a></div>;
    }

    const roomProducts = firestoreProducts.length > 0
        ? firestoreProducts.filter(p => p.room === activeRoom)
        : getProductsByRoom(project.selectedTemplateId || '', activeRoom);

    // Group by category and sort products within each category by sortOrder
    const productsByCategory = roomProducts.reduce((acc: Record<string, any[]>, product: any) => {
        const cat = (product.category || 'Other').trim();
        if (!acc[cat]) acc[cat] = [];
        acc[cat].push(product);
        return acc;
    }, {} as Record<string, any[]>);

    // Sort products within each category by sortOrder (maintains CSV upload order)
    Object.keys(productsByCategory).forEach(category => {
        productsByCategory[category].sort((a, b) => {
            const orderA = a.sortOrder ?? 999999;
            const orderB = b.sortOrder ?? 999999;
            return orderA - orderB;
        });
    });

    // Calculate sorted categories based on Admin Config -> CSV Order
    const sortedCategories = (() => {
        // 1. Get all available categories from products
        const availableCategories = Object.keys(productsByCategory);

        // 2. Get configured order from Admin Panel (useRoomConfig)
        const configuredOrder = roomCategoryConfig[activeRoom] || [];

        // 3. Sort: Configured items first (in order), then others (by CSV order)
        return availableCategories.sort((catA, catB) => {
            const indexA = configuredOrder.indexOf(catA);
            const indexB = configuredOrder.indexOf(catB);

            // Both in config: use config order
            if (indexA !== -1 && indexB !== -1) {
                return indexA - indexB;
            }

            // Only A in config: A comes first
            if (indexA !== -1) return -1;
            // Only B in config: B comes first
            if (indexB !== -1) return 1;

            // Neither in config: use CSV sortOrder (fallback)
            const minOrderA = Math.min(...productsByCategory[catA].map(p => p.sortOrder ?? 999999));
            const minOrderB = Math.min(...productsByCategory[catB].map(p => p.sortOrder ?? 999999));
            return minOrderA - minOrderB;
        });
    })();

    // Handlers
    const handleDownloadPDF = () => {
        trackPdfDownload();
        generateQuotationPDF(project, {
            name: displayName || 'Valued Customer',
            contact: phoneNumber || '-',
            email: email || '-',
            message: ''
        });
    };

    const handleWhatsApp = () => {
        trackWhatsAppClick();
        const phone = "+918977744602";
        const message = encodeURIComponent(
            `Hi Evaanya Interiors! I'm interested in customizing my ${project.layout}.\n\nSelected Budget: ${formatCurrency(project.userBudgetLimit)}\nCurrent Estimate: ${formatCurrency(project.totals.grandTotal)}\n\nI'd like to discuss the design further.`
        );
        window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
    };

    const handleSave = async () => {
        if (!user) {
            alert("Please login to save your project.");
            return;
        }

        if (project.selectedTemplateId && !isSaving) {
            setIsSaving(true);
            try {
                await saveProject?.(undefined, true);
                setShowSaveSuccess(true);
            } catch (error) {
                console.error("Failed to save:", error);
                alert("Failed to save project. Please try again.");
            } finally {
                setIsSaving(false);
            }
        }
    };

    const handleShare = () => {
        if (!project.selectedTemplateId) {
            alert("No design selected to share.");
            return;
        }

        // Create shareable URL with templateId
        const shareUrl = `${window.location.origin}${window.location.pathname}#/customizer?templateId=${project.selectedTemplateId}`;

        // Copy to clipboard
        navigator.clipboard.writeText(shareUrl).then(() => {
            alert("Design link copied to clipboard! Share it with anyone to show them this design.");
        }).catch((err) => {
            console.error("Failed to copy:", err);
            alert(`Share this link: ${shareUrl}`);
        });
    };

    return (
        <div className="h-full-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
            {/* ==================== MOBILE LAYOUT ==================== */}
            <div className="lg:hidden block h-full relative">
                <DesktopInfoBar
                    templateName={templateName}
                    tierName={tierName}
                    templateDescription={templateDescription}
                    grandTotal={project.totals.grandTotal}
                    roomTotal={roomTotal}
                    formatCurrency={formatCurrency}
                    onSave={handleSave}
                    isSaving={isSaving}
                    onDownload={handleDownloadPDF}
                    onWhatsApp={handleWhatsApp}
                    onShare={handleShare}
                />

                <DesktopRoomTabs
                    roomTabs={roomTabs}
                    activeRoom={activeRoom}
                    onRoomChange={setActiveRoom}
                />

                {/* Mobile Room Preview */}
                <div className="flex-1 flex flex-col min-h-0 h-min w-full bg-black">
                    <div className="w-full md:container px-0 md:mx-auto md:px-6 flex flex-col h-min">
                        <MobilePreview
                            imageSrc={previewImage || getRoomImage(activeRoom)}
                            altText={`${activeRoom} Preview`}
                        />
                    </div>
                    <div className="container mx-auto px-6 flex flex-col h-full">

                        {/* Mobile Category Area */}
                        <div className="flex-1 bg-black min-h-0 overflow-hidden flex flex-col mt-4">
                            {expandedCategory ? (
                                <MobileCategoryDetail
                                    category={expandedCategory}
                                    products={productsByCategory[expandedCategory] || []}
                                    projectItems={project.items}
                                    activeRoom={activeRoom}
                                    onClose={() => setExpandedCategory(null)}
                                    hasPrev={Object.keys(productsByCategory).indexOf(expandedCategory) > 0}
                                    hasNext={Object.keys(productsByCategory).indexOf(expandedCategory) < Object.keys(productsByCategory).length - 1}
                                    onPrevCategory={() => {
                                        const categories = Object.keys(productsByCategory);
                                        const idx = categories.indexOf(expandedCategory);
                                        if (idx > 0) setExpandedCategory(categories[idx - 1]);
                                        const img = getCategoryImage(activeRoom, categories[idx - 1]);
                                        if (img) setPreviewImage(img);
                                    }}
                                    onNextCategory={() => {
                                        const categories = Object.keys(productsByCategory);
                                        const idx = categories.indexOf(expandedCategory);
                                        if (idx < categories.length - 1) setExpandedCategory(categories[idx + 1]);
                                        const img = getCategoryImage(activeRoom, categories[idx + 1]);
                                        if (img) setPreviewImage(img);
                                    }}
                                    onToggleItem={toggleItemSelection}
                                    formatCurrency={formatCurrency}
                                />
                            ) : (
                                <MobileCategoryList
                                    productsByCategory={productsByCategory}
                                    categories={sortedCategories}
                                    projectItems={project.items}
                                    activeRoom={activeRoom}
                                    onSelectCategory={(category) => {
                                        setExpandedCategory(category);
                                        const img = getCategoryImage(activeRoom, category);
                                        if (img) setPreviewImage(img);
                                    }}
                                    formatCurrency={formatCurrency}
                                />
                            )}
                        </div>

                        {/* Mobile Action Buttons */}
                        <div className="bg-black border-t border-white/10 p-4 mt-auto pb-8">
                            <div className="flex flex-col gap-2">
                                {/* Save Project */}
                                <button
                                    onClick={handleSave}
                                    disabled={isSaving}
                                    className="flex items-center justify-center gap-2 px-4 py-3 bg-[#111] border border-white/20 rounded-md active:bg-[#222] transition-colors text-sm font-medium text-white disabled:opacity-50"
                                >
                                    {isSaving ? (
                                        <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <svg className="w-4 h-4" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M16.25 21V16.235C16.2497 16.026 16.2083 15.8192 16.128 15.6262C16.0477 15.4333 15.9302 15.2581 15.7822 15.1106C15.6341 14.9631 15.4585 14.8462 15.2652 14.7667C15.072 14.6872 14.865 14.6465 14.656 14.647H9.344C9.13503 14.6465 8.92801 14.6872 8.73477 14.7667C8.54153 14.8462 8.36586 14.9631 8.21782 15.1106C8.06978 15.2581 7.95226 15.4333 7.87199 15.6262C7.79171 15.8192 7.75026 16.026 7.75 16.235V21M16.25 3.28501V5.64701C16.2497 5.85598 16.2083 6.06285 16.128 6.25579C16.0477 6.44873 15.9302 6.62395 15.7822 6.77143C15.6341 6.91892 15.4585 7.03577 15.2652 7.11532C15.072 7.19486 14.865 7.23554 14.656 7.23501H9.344C9.13503 7.23554 8.92801 7.19486 8.73477 7.11532C8.54153 7.03577 8.36586 6.91892 8.21782 6.77143C8.06978 6.62395 7.95226 6.44873 7.87199 6.25579C7.79171 6.06285 7.75026 5.85598 7.75 5.64701V3.00001M16.25 3.28501C15.8353 3.09719 15.3853 3.00003 14.93 3.00001H7.75M16.25 3.28501C16.594 3.44101 16.911 3.65901 17.184 3.93001L19.566 6.30501C19.8618 6.59933 20.0965 6.94915 20.2568 7.3344C20.4171 7.71965 20.4997 8.13275 20.5 8.55001V17.822C20.4997 18.24 20.4171 18.6539 20.2567 19.0399C20.0963 19.426 19.8614 19.7766 19.5654 20.0718C19.2694 20.367 18.9181 20.6009 18.5316 20.7601C18.1451 20.9194 17.731 21.0009 17.313 21H6.688C6.26998 21.0011 5.85585 20.9197 5.4693 20.7605C5.08276 20.6014 4.73139 20.3676 4.43529 20.0725C4.13919 19.7774 3.90417 19.4269 3.74369 19.0409C3.5832 18.6549 3.50039 18.241 3.5 17.823V6.17601C3.50052 5.75807 3.58343 5.34433 3.74397 4.95846C3.90452 4.57258 4.13956 4.22214 4.43564 3.92716C4.73173 3.63219 5.08306 3.39848 5.46953 3.23939C5.85601 3.0803 6.27006 2.99896 6.688 3.00001H7.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    )}
                                    <span>Save Project</span>
                                </button>

                                {/* Download Estimate */}
                                <button
                                    onClick={handleDownloadPDF}
                                    className="flex items-center justify-center gap-2 px-4 py-3 bg-[#111] border border-white/20 rounded-md active:bg-[#222] transition-colors text-sm font-medium text-white"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                    </svg>
                                    <span>Download Estimate</span>
                                </button>

                                {/* Send Message */}
                                <button
                                    onClick={handleWhatsApp}
                                    className="flex items-center justify-center gap-2 px-4 py-3 bg-[#111] border border-white/20 rounded-md active:bg-[#222] transition-colors text-sm font-medium text-white"
                                >
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                                    </svg>
                                    <span>Send Message</span>
                                </button>

                                {/* Share Design */}
                                <button
                                    onClick={handleShare}
                                    className="flex items-center justify-center gap-2 px-4 py-3 bg-[#111] border border-white/20 rounded-md active:bg-[#222] transition-colors text-sm font-medium text-white"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                                    </svg>
                                    <span>Share Design</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ==================== DESKTOP LAYOUT ==================== */}
            <div className="hidden lg:block sticky top-[80px] z-50">
                <DesktopInfoBar
                    templateName={templateName}
                    tierName={tierName}
                    templateDescription={templateDescription}
                    grandTotal={project.totals.grandTotal}
                    roomTotal={roomTotal}
                    formatCurrency={formatCurrency}
                    onSave={handleSave}
                    isSaving={isSaving}
                    onDownload={handleDownloadPDF}
                    onWhatsApp={handleWhatsApp}
                    onShare={handleShare}
                />

                <DesktopRoomTabs
                    roomTabs={roomTabs}
                    activeRoom={activeRoom}
                    onRoomChange={setActiveRoom}
                />
            </div>

            <div className="hidden lg:block bg-black">
                <div className="container mx-auto px-6 py-8">
                    {/* Render cards sorted by Firestore order */}
                    {sortedCategories.map(category => (
                        <DesktopCategoryCard
                            key={category}
                            category={category}
                            products={productsByCategory[category]}
                            projectItems={project.items}
                            activeRoom={activeRoom}
                            categoryImage={getCategoryImage(activeRoom, category) || getRoomImage(activeRoom)}
                            onItemToggle={toggleItemSelection}
                            onUpdateVariant={updateItemVariant}
                            formatCurrency={formatCurrency}
                        />
                    ))}
                </div>




            </div>

            {/* Modals */}
            <BudgetWarningModal
                budgetWarning={budgetWarning}
                projectTotal={project.totals.grandTotal}
                onRevert={revertLastChange}
                onProceed={acceptNewBudget}
                formatCurrency={formatCurrency}
            />

            <CheckoutSuccessModal
                isOpen={showCheckoutSuccess}
                onClose={() => setShowCheckoutSuccess(false)}
                projectLayout={project.layout}
            />

            <SaveSuccessModal
                isOpen={showSaveSuccess}
                onClose={() => setShowSaveSuccess(false)}
            />
        </div >
    );
};
