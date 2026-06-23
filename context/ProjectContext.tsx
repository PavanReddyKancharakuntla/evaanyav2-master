import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Project, CartItem } from '../types';
import { TEMPLATES, getDefaultCartItems, getProduct } from '../constants';
import { useAuth } from './AuthContext';
import { doc, getDoc, setDoc, collection, addDoc, getDocs, query, where } from 'firebase/firestore';
import { db } from '../src/firebase';

// Interface for Firestore product
interface FirestoreProduct {
  templateId: string;
  productId: string;
  name: string;
  category: string;
  room: string;
  basePrice: number;
  imageUrl: string;
  isDefault: boolean;
  variants: { name: string; priceModifier: number }[];
  dimensions?: string;
  noOfUnits?: string;
  costPerUnit?: string;
  // New CSV fields
  unit?: string;
  quantity?: number;
  pricePerUnit?: number;
  sortOrder?: number;
}

// Fetch products from Firestore for a template
const fetchFirestoreProducts = async (templateId: string): Promise<CartItem[]> => {
  try {
    const productsRef = collection(db, 'template_products');
    const q = query(productsRef, where('templateId', '==', templateId));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return [];
    }

    const products: FirestoreProduct[] = snapshot.docs.map(doc => ({
      ...doc.data() as FirestoreProduct
    }));

    // Filter to only default (base) products and map to CartItem format
    const cartItems: CartItem[] = products
      .filter(p => p.isDefault)
      .map((product, index) => ({
        id: `item-${templateId}-${index}`,
        productId: product.productId,
        name: product.name,
        category: product.category,
        room: product.room,
        qty: 1,
        unitPrice: product.basePrice,
        variantName: product.variants?.[0]?.name || '',
        imageUrl: product.imageUrl || '',
        dimensions: product.dimensions || '',
        noOfUnits: product.noOfUnits || '',
        costPerUnit: product.costPerUnit || '',
        // CSV fields for PDF display
        unit: product.unit || '',
        quantity: product.quantity || 0,
        pricePerUnit: product.pricePerUnit || 0,
        sortOrder: product.sortOrder || 0,
      }));

    return cartItems;
  } catch (error) {
    console.error('Error fetching Firestore products:', error);
    return [];
  }
};

// Interface for Firestore template data
interface FirestoreTemplateData {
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
  isActive: boolean;
}

// Fetch a single template from Firestore by ID
const fetchFirestoreTemplate = async (templateId: string): Promise<FirestoreTemplateData | null> => {
  try {
    const templateRef = doc(db, 'templates', templateId);
    const templateSnap = await getDoc(templateRef);

    if (templateSnap.exists()) {
      return { id: templateSnap.id, ...templateSnap.data() } as FirestoreTemplateData;
    }
    return null;
  } catch (error) {
    console.error('Error fetching template from Firestore:', error);
    return null;
  }
};

interface BudgetWarning {
  type: 'limit_exceeded' | 'change_spike';
  amount: number;
  percent: number;
  threshold: number;
}

interface ProjectContextType {
  project: Project;
  updateProjectField: <K extends keyof Project>(key: K, value: Project[K]) => void;
  selectTemplate: (templateId: string) => void;
  updateItemVariant: (itemId: string, variantName: string, priceModifier: number) => void;
  swapItem: (itemId: string, newProductId: string) => void;
  toggleItemSelection: (itemId: string, productId: string, room: string, productData?: { name: string; category: string; basePrice: number; imageUrl?: string; variants?: { name: string; priceModifier: number }[]; dimensions?: string; noOfUnits?: string; costPerUnit?: string }) => void;
  acceptNewBudget: () => void;
  revertLastChange: () => void;
  budgetWarning: BudgetWarning | null;
  clearBudgetWarning: () => void;
  loadProject: (project: Project) => void;
  saveProject: (name?: string, forceNew?: boolean) => Promise<string | undefined>;
  resetProject: () => void;
  trackPdfDownload: () => void;
  trackWhatsAppClick: () => void;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

const INITIAL_PROJECT: Project = {
  id: 'draft-1',
  createdAt: new Date().toISOString(),
  status: 'draft',
  pdfDownloaded: null,
  whatsappClicked: null,
  layout: 'Spectra',
  areaRange: null,
  homeType: null,
  orientation: null,
  budget: 0,
  userBudgetLimit: 0,
  userBudgetMax: 0,
  laborCost: 0,
  budgetOverrideConfirmed: false,
  selectedTemplateId: null,
  items: [],
  totals: {
    materials: 0,
    modulars: 0,
    labor: 0,
    grandTotal: 0,
  },
  consent: {
    lastAcceptedBudget: 0,
    timestamp: null,
  },
};

export const ProjectProvider = ({ children }: { children?: ReactNode }) => {
  const [project, setProject] = useState<Project>(INITIAL_PROJECT);
  const [previousProjectState, setPreviousProjectState] = useState<Project | null>(null);
  const [budgetWarning, setBudgetWarning] = useState<BudgetWarning | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Auth Integration
  const { user } = useAuth();
  const [isProjectLoaded, setIsProjectLoaded] = useState(false);

  // Load project from Firestore on login
  useEffect(() => {
    const loadUserProject = async () => {
      if (!user) return;

      try {
        // Check URL parameters for shared design (templateId)
        const urlParams = new URLSearchParams(window.location.hash.split('?')[1]);
        const sharedTemplateId = urlParams.get('templateId');

        // If URL has templateId parameter, load that template instead of user's project
        if (sharedTemplateId) {
          console.log(`Loading shared template from URL: ${sharedTemplateId}`);

          // Validate template exists before loading
          const firestoreTemplate = await fetchFirestoreTemplate(sharedTemplateId);
          const template = firestoreTemplate || TEMPLATES.find(t => t.id === sharedTemplateId);

          if (template) {
            // Load the shared template
            await selectTemplate(sharedTemplateId);
            setIsProjectLoaded(true);
            return; // Exit early, don't load user's current project
          } else {
            console.warn(`Shared template not found: ${sharedTemplateId}. Falling back to user's project.`);
            // Fall through to load user's current project
          }
        }

        // Default behavior: Load user's current project
        const projectRef = doc(db, 'users', user.uid, 'projects', 'current-project');
        const projectSnap = await getDoc(projectRef);

        if (projectSnap.exists()) {
          const data = projectSnap.data() as Project;
          // Only overwrite if the current in-memory project is effectively empty/default OR if we are explicitly loading
          // If the user just came from the builder flow with a fresh project, we might want to keep that?
          // Strategy: If current project has items, prompt or save as new? 
          // For seamless flow: If budget/layout is set (user came from builder), keep it. 
          // If budget is 0 (direct login from home), load from DB.

          if (project.budget === 0 && project.items.length === 0) {
            setProject(data);
          }
        }
        setIsProjectLoaded(true);
      } catch (error) {
        console.error("Error loading project:", error);
        setIsProjectLoaded(true);
      }
    };

    loadUserProject();
  }, [user]); // Runs when user logs in

  // Auto-save to Firestore (Debounced)
  useEffect(() => {
    if (!user) return;

    // Don't save if we haven't tried loading yet to avoid overwriting with empty init state
    // But if we have valid data (budget > 0), we should save
    if (project.budget === 0 && project.items.length === 0) return;

    const saveTimeout = setTimeout(async () => {
      try {
        const projectToSave = { ...project, lastModified: new Date().toISOString() };
        // Save as 'current-project' for easy retrieval in this MVP
        await setDoc(doc(db, 'users', user.uid, 'projects', 'current-project'), projectToSave);
        // console.log("Project auto-saved to Firestore");
      } catch (error) {
        console.error("Error auto-saving project:", error);
      }
    }, 2000); // 2 second debounce

    return () => clearTimeout(saveTimeout);
  }, [project, user]);

  // Calculate totals whenever items or laborCost change
  useEffect(() => {
    const newTotals = project.items.reduce(
      (acc, item) => {
        const itemTotal = item.unitPrice * item.qty;
        if (item.category === 'Furniture' || item.category === 'Modular') acc.modulars += itemTotal;
        else acc.materials += itemTotal;
        return acc;
      },
      { materials: 0, modulars: 0, labor: project.laborCost, grandTotal: 0 }
    );
    newTotals.grandTotal = newTotals.materials + newTotals.modulars + newTotals.labor;

    if (newTotals.grandTotal !== project.totals.grandTotal) {
      setProject(prev => ({ ...prev, totals: newTotals }));
    }
  }, [project.items, project.laborCost]);

  // Handle Budget Warnings (Limit Exceeded & Percentage Spike)
  useEffect(() => {
    // Disabled budget warnings for now as per request
    /*
    if (budgetWarning) return;

    const currentTotal = project.totals.grandTotal;

    // 1. Check if we strictly exceeded the user selected budget limit
    // We check if (currentTotal > userBudgetLimit) AND (user hasn't already consented to a higher amount or this specific override)
    if (project.userBudgetLimit > 0 && currentTotal > project.userBudgetLimit) {

      // If we haven't confirmed an override yet OR if we are exceeding the *previously accepted* budget significantly again
      // But for strict "exceeds limit" check:
      if (!project.budgetOverrideConfirmed) {
        setBudgetWarning({
          type: 'limit_exceeded',
          amount: currentTotal - project.userBudgetLimit,
          percent: (currentTotal - project.userBudgetLimit) / project.userBudgetLimit,
          threshold: project.userBudgetLimit
        });
        return;
      }
    }

    // 2. Check for percentage spike against last accepted budget
    if (project.consent.lastAcceptedBudget > 0) {
      const delta = currentTotal - project.consent.lastAcceptedBudget;
      const percent = delta / project.consent.lastAcceptedBudget;

      // If increase is > 5%
      if (percent > 0.05) {
        setBudgetWarning({
          type: 'change_spike',
          amount: delta,
          percent: percent,
          threshold: project.consent.lastAcceptedBudget
        });
      }
    }
    */
  }, [project.totals.grandTotal, project.userBudgetLimit, project.budgetOverrideConfirmed, project.consent.lastAcceptedBudget]);

  // Update preview image when room changes
  useEffect(() => {
    if (project.items.length === 0) {
      setPreviewImage(null); // Reset to default room image
    }
  }, [project.items]);

  const updateProjectField = <K extends keyof Project>(key: K, value: Project[K]) => {
    setProject((prev) => ({ ...prev, [key]: value }));
  };

  const selectTemplate = async (templateId: string) => {
    // Try to fetch template from Firestore first
    const firestoreTemplate = await fetchFirestoreTemplate(templateId);

    // Fallback to hardcoded constants if not found in Firestore
    const template = firestoreTemplate || TEMPLATES.find((t) => t.id === templateId);
    if (!template) {
      console.error('Template not found:', templateId);
      return;
    }

    // Try to fetch products from Firestore first, then fallback to constants
    let initialItems: CartItem[] = await fetchFirestoreProducts(templateId);

    // Fallback to hardcoded constants if Firestore is empty
    if (initialItems.length === 0) {
      // console.log('No Firestore products found, using fallback constants');
      initialItems = getDefaultCartItems(templateId);
    } else {
      // console.log(`Loaded ${initialItems.length} default products from Firestore`);
    }

    // Calculate sum of items
    const itemsTotal = initialItems.reduce((sum, item) => sum + item.unitPrice, 0);

    // Calculate required labor/service cost to match the template's starting estimate
    const derivedLaborCost = Math.max(0, template.baseCost - itemsTotal);

    // Prepare template data for Customizer (roomImages, categoryImages)
    const templateData = firestoreTemplate ? {
      name: firestoreTemplate.name,
      description: firestoreTemplate.description,
      roomImages: firestoreTemplate.roomImages || {},
      categoryImages: firestoreTemplate.categoryImages || {}
    } : undefined;

    setProject((prev) => ({
      ...prev,
      selectedTemplateId: templateId,
      items: initialItems,
      budget: template.baseCost,
      laborCost: derivedLaborCost,
      templateData,
      consent: {
        lastAcceptedBudget: template.baseCost,
        timestamp: new Date().toISOString()
      },
      budgetOverrideConfirmed: prev.userBudgetLimit > 0 && template.baseCost > prev.userBudgetLimit
    }));
  };

  const updateItemVariant = (itemId: string, variantName: string, priceModifier: number) => {
    setPreviousProjectState(JSON.parse(JSON.stringify(project)));

    setProject((prev) => {
      const updatedItems = prev.items.map((item) => {
        if (item.id === itemId) {
          const product = getProduct(prev.selectedTemplateId!, item.productId);
          if (!product) return item;
          const newPrice = product.basePrice + priceModifier;
          return { ...item, variantName, unitPrice: newPrice };
        }
        return item;
      });
      return { ...prev, items: updatedItems };
    });
  };

  const swapItem = (itemId: string, newProductId: string) => {
    // Assuming context has access to template ID, though strictly speaking swapItem implies we know the new product
    // For now, assume the new product belongs to current template
    if (!project.selectedTemplateId) return;
    const newProduct = getProduct(project.selectedTemplateId, newProductId);
    if (!newProduct) return;

    setPreviousProjectState(JSON.parse(JSON.stringify(project)));

    setProject((prev) => {
      const updatedItems = prev.items.map((item) => {
        if (item.id === itemId) {
          // Reset to default variant of new product
          const defaultVariant = newProduct.variants[0];
          setPreviewImage(newProduct.imageUrl); // Update preview image to the swapped product
          return {
            ...item,
            productId: newProduct.productId, // TemplateProduct uses productId
            name: newProduct.name,
            category: newProduct.category,
            unitPrice: newProduct.basePrice + (defaultVariant?.priceModifier || 0),
            variantName: defaultVariant?.name || '',
            imageUrl: newProduct.imageUrl
          };
        }
        return item;
      });
      return { ...prev, items: updatedItems };
    });
  };

  const toggleItemSelection = (itemId: string, productId: string, room: string, productData?: { name: string; category: string; basePrice: number; imageUrl?: string; variants?: { name: string; priceModifier: number }[]; dimensions?: string; noOfUnits?: string; costPerUnit?: string }) => {
    setPreviousProjectState(JSON.parse(JSON.stringify(project)));

    setProject((prev) => {
      const existingItem = prev.items.find((item) => item.id === itemId);

      if (existingItem && existingItem.qty > 0) {
        // Uncheck item - set qty to 0 instead of removing
        const updatedItems = prev.items.map((item) =>
          item.id === itemId ? { ...item, qty: 0 } : item
        );
        return { ...prev, items: updatedItems };
      } else if (existingItem && existingItem.qty === 0) {
        // Check item - restore qty to 1
        const updatedItems = prev.items.map((item) =>
          item.id === itemId ? { ...item, qty: 1 } : item
        );
        return { ...prev, items: updatedItems };
      } else {
        // Add new item - use productData if provided, fallback to hardcoded constants
        const product = productData || getProduct(prev.selectedTemplateId!, productId);
        if (!product) {
          console.error('[toggleItemSelection] Cannot add item - product not found:', productId);
          return prev;
        }

        const newItem: CartItem = {
          id: itemId,
          productId: productId,
          name: product.name,
          category: product.category,
          room: room,
          qty: 1,
          unitPrice: product.basePrice,
          variantName: product.variants?.[0]?.name || '',
          imageUrl: product.imageUrl || '',
          dimensions: productData?.dimensions || '',
          noOfUnits: productData?.noOfUnits || '',
          costPerUnit: productData?.costPerUnit || '',
        };

        // console.log('[toggleItemSelection] Adding new item:', newItem);
        return { ...prev, items: [...prev.items, newItem] };
      }
    });
  };

  const acceptNewBudget = () => {
    setProject((prev) => ({
      ...prev,
      consent: {
        lastAcceptedBudget: prev.totals.grandTotal,
        timestamp: new Date().toISOString()
      },
      budgetOverrideConfirmed: true
    }));
    setBudgetWarning(null);
    setPreviousProjectState(null);
  };

  const revertLastChange = () => {
    if (previousProjectState) {
      setProject(previousProjectState);
      setPreviousProjectState(null);
      setBudgetWarning(null);
    }
  };

  const clearBudgetWarning = () => setBudgetWarning(null);

  const resetProject = () => {
    setProject(INITIAL_PROJECT);
    setPreviousProjectState(null);
    setBudgetWarning(null);
    setIsProjectLoaded(false); // Reset loaded flag
  };

  const saveProject = async (name?: string, forceNew: boolean = false) => {
    if (!user) {
      console.error("Cannot save project: User not authenticated");
      throw new Error("User not authenticated");
    }

    try {
      const timestamp = new Date().toISOString();
      // Sanitize project object to remove undefined values (specifically templateData)
      const sanitizedProject = JSON.parse(JSON.stringify(project));

      const projectToSave = {
        ...sanitizedProject,
        lastModified: timestamp,
      };

      // If forcing new, remove the ID so Firestore generates a new one
      if (forceNew) {
        delete (projectToSave as any).id;
      }

      let docRef;
      if (forceNew || project.id === 'draft-1' || !project.id) {
        // Create new doc in 'projects' subcollection
        const projectsCollection = collection(db, 'users', user.uid, 'projects');
        docRef = await addDoc(projectsCollection, projectToSave);

        // Update local state with new ID
        setProject(prev => ({ ...prev, id: docRef.id, lastModified: timestamp }));
        // console.log("Created new project with ID:", docRef.id);
      } else {
        // Update existing
        docRef = doc(db, 'users', user.uid, 'projects', project.id);
        await setDoc(docRef, projectToSave, { merge: true });
        // console.log("Updated project:", project.id);
      }

      return docRef.id;
    } catch (error) {
      console.error("Error saving project:", error);
      throw error;
    }
  };

  const loadProject = (newProject: Project) => {
    setProject(newProject);
    setPreviousProjectState(null);
    setBudgetWarning(null);
  };

  const trackPdfDownload = () => {
    if (!project.pdfDownloaded) {
      setProject(prev => ({ ...prev, pdfDownloaded: new Date().toISOString() }));
    }
  };

  const trackWhatsAppClick = () => {
    if (!project.whatsappClicked) {
      setProject(prev => ({ ...prev, whatsappClicked: new Date().toISOString() }));
    }
  };

  return (
    <ProjectContext.Provider
      value={{
        project,
        updateProjectField,
        selectTemplate,
        updateItemVariant,
        swapItem,
        toggleItemSelection,
        acceptNewBudget,
        revertLastChange,
        budgetWarning,
        clearBudgetWarning,
        loadProject,
        saveProject,
        resetProject,
        trackPdfDownload,
        trackWhatsAppClick
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

export const useProject = () => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
};
