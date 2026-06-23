
export type ProjectStatus = 'draft' | 'completed' | 'contacted' | 'converted';

export interface Project {
  id: string;
  createdAt: string;                    // ISO timestamp when project was created
  status: ProjectStatus;                // Lead status for admin tracking
  pdfDownloaded: string | null;         // ISO timestamp when PDF was downloaded
  whatsappClicked: string | null;       // ISO timestamp when WhatsApp was clicked
  layout: 'Spectra' | 'Loft' | 'Landmark' | 'Broadway' | null;
  areaRange: string | null;
  homeType: string | null;
  orientation: 'East Facing' | 'West Facing' | null;
  budget: number; // Initial estimate based on template
  userBudgetLimit: number; // The minimum of selected budget range (e.g., 800000 for "From 8 Lakhs")
  userBudgetMax: number; // The maximum of selected budget range (e.g., 1400000 for "From 8 Lakhs")
  laborCost: number; // Dynamic labor cost to ensure baseCost + items = Template Price
  budgetOverrideConfirmed: boolean; // Whether user has consented to exceed the limit
  selectedTemplateId: string | null;
  items: CartItem[];
  totals: ProjectTotals;
  consent: {
    lastAcceptedBudget: number;
    timestamp: string | null;
  };
  // Template data from Firestore (for dynamic templates)
  templateData?: {
    name: string;
    description: string;
    roomImages: Record<string, string>;
    categoryImages: Record<string, Record<string, string>>;
  };
}

export interface UserProfile {
  uid: string;
  email: string | null;
  phone: string | null;
  displayName: string | null;
  photoURL: string | null;
  createdAt: string;        // When user first signed up
  lastActive: string;       // Last activity timestamp
  totalProjects: number;    // Count of user's projects
}

export interface CartItem {
  id: string; // Unique instance ID
  productId: string;
  name: string;
  category: string;
  room: string;
  qty: number;
  unitPrice: number;
  variantName: string;
  imageUrl: string;
  dimensions?: string;
  noOfUnits?: string;
  costPerUnit?: string;
  // New fields from CSV
  unit?: string;        // From "Product Unit" column
  quantity?: number;    // From "Quantity" column
  pricePerUnit?: number; // From "Price per Unit" column
  sortOrder?: number;    // For preserving CSV order in PDF
}

export interface Product {
  id: string;
  name: string;
  category: string;
  basePrice: number;
  variants: ProductVariant[];
  imageUrl: string;
  description?: string;
  color?: string;
}

export interface ProductVariant {
  name: string;
  priceModifier: number;
  imageToken?: string; // String segment for filename generation (e.g. "open-box")
}

export interface TemplateProduct {
  productId: string;
  name: string;
  category: string;
  room: string;
  basePrice: number;
  imageUrl: string;
  description?: string;
  variants: ProductVariant[];
  dimensions?: string;
  noOfUnits?: string;
  costPerUnit?: string;
  // For boolean products (present/absent)
  imageToken?: string; // Token when present
  defaultToken?: string; // Token when absent (optional)
}

export interface TemplateProductConfig {
  templateId: string;
  products: TemplateProduct[];
  defaultCartItems: {
    productId: string;
    variantName?: string;
    qty: number;
    room?: string;
  }[];
  // Configuration for dynamic image generation
  imageGeneration?: {
    baseUrl: string; // e.g. "/renders/templates/t-economy/living/"
    sequence: string[]; // Order of product IDs to construct filename
    separator?: string; // Default "_"
  };
}

export interface ProjectTotals {
  materials: number;
  modulars: number;
  labor: number;
  grandTotal: number;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  baseCost: number;
  style: string;
  features: string[];
  // Multi-value filter fields - template appears if user selection matches any value in array
  orientation: ('East Facing' | 'West Facing')[];
  areaRange: ('1980 sq.ft' | '2210 sq.ft' | '2220 sq.ft')[];
  layout: ('Spectra' | 'Loft' | 'Landmark' | 'Broadway')[];
  homeType: string[]; // e.g., ['Type 1', 'Type 2', 'NB Type-1', etc.]
  tier?: string; // 'Element' | 'Signature' | 'Bespoke'
}

export interface TemplateRoomImage {
  templateId: string;
  rooms: {
    [roomName: string]: string;
  };
}
