// Hook to fetch templates from Firestore
// This replaces the hardcoded TEMPLATES constant for dynamic template management

import { useState, useEffect } from 'react';
import { collection, getDocs, query, where, doc, getDoc } from 'firebase/firestore';
import { db } from '../src/firebase';

// Template interface matching Firestore schema
export interface FirestoreTemplate {
    id: string;
    name: string;
    description: string;
    style: string;
    baseCost: number;
    features: string[];
    imageUrl: string;
    orientation: string[];
    areaRange: string[];
    layout: string[];
    homeType: string[];
    roomImages: Record<string, string>;
    categoryImages: Record<string, Record<string, string>>;
    createdAt: string;
    createdBy: string;
    updatedAt: string;
    isActive: boolean;
}

export interface TemplateProduct {
    id: string;
    templateId: string;
    productId: string;
    name: string;
    category: string;
    room: string;
    basePrice: number;
    imageUrl: string;
    description?: string;
    variants: { name: string; priceModifier: number }[];
    isDefault: boolean;
    sortOrder: number;
    dimensions?: string;
    noOfUnits?: string;
    costPerUnit?: string;
}

interface UseTemplatesReturn {
    templates: FirestoreTemplate[];
    loading: boolean;
    error: string | null;
    refetch: () => void;
}

export const useTemplates = (): UseTemplatesReturn => {
    const [templates, setTemplates] = useState<FirestoreTemplate[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchTemplates = async () => {
        setLoading(true);
        setError(null);

        try {
            const templatesRef = collection(db, 'templates');
            const q = query(templatesRef, where('isActive', '==', true));
            const snapshot = await getDocs(q);

            const fetchedTemplates: FirestoreTemplate[] = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as FirestoreTemplate));

            setTemplates(fetchedTemplates);
        } catch (err) {
            console.error('Error fetching templates:', err);
            setError(err instanceof Error ? err.message : 'Failed to fetch templates');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTemplates();
    }, []);

    return { templates, loading, error, refetch: fetchTemplates };
};

// Hook to fetch products for a specific template
export const useTemplateProducts = (templateId: string | null) => {
    const [products, setProducts] = useState<TemplateProduct[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!templateId) {
            setProducts([]);
            return;
        }

        const fetchProducts = async () => {
            setLoading(true);
            setError(null);

            try {
                const productsRef = collection(db, 'template_products');
                const q = query(productsRef, where('templateId', '==', templateId));
                const snapshot = await getDocs(q);

                const fetchedProducts: TemplateProduct[] = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                } as TemplateProduct));

                // Sort by room, category, then sortOrder
                fetchedProducts.sort((a, b) => {
                    if (a.room !== b.room) return a.room.localeCompare(b.room);
                    if (a.category !== b.category) return a.category.localeCompare(b.category);
                    return a.sortOrder - b.sortOrder;
                });

                setProducts(fetchedProducts);
            } catch (err) {
                console.error('Error fetching products:', err);
                setError(err instanceof Error ? err.message : 'Failed to fetch products');
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [templateId]);

    return { products, loading, error };
};

// Hook to fetch a single template by ID (for live updates)
export const useTemplate = (templateId: string | null) => {
    const [template, setTemplate] = useState<FirestoreTemplate | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!templateId) {
            setTemplate(null);
            return;
        }

        const fetchTemplate = async () => {
            setLoading(true);
            try {
                const docRef = doc(db, 'templates', templateId);
                const snap = await getDoc(docRef);
                if (snap.exists()) {
                    setTemplate({ id: snap.id, ...snap.data() } as FirestoreTemplate);
                } else {
                    setError('Template not found');
                }
            } catch (err) {
                console.error('Error fetching template:', err);
                setError(err instanceof Error ? err.message : 'Failed to fetch template');
            } finally {
                setLoading(false);
            }
        };
        fetchTemplate();
    }, [templateId]);

    return { template, loading, error };
};
