import { Template, Product, TemplateRoomImage, CartItem, TemplateProduct, TemplateProductConfig } from './types';

// Images
export const IMAGES = {
  logo: '/logo.png',
  hero: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80',
  builderHero: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
  layoutSpectra: '/properties/spectra-home-page-card.jpg',
  layoutLoft: '/properties/loft-home-page-card.jpg',
  layoutLandmark: '/properties/landmark-home-page-card.jpg',
  layoutBroadway: '/properties/broadway-home-page-card.jpg',
};

export const ROOM_IMAGES: TemplateRoomImage[] = [];

// Helper function to generate preview image URL based on TV Wall selections
export const generatePreviewImageUrl = (selections: {
  tvUnitVariant?: string; // 'Open Box' or 'Profile Shutter'
  tvWallPanellingVariant?: string; // 'Green Stone 1', 'Green Stone 2', or null
  hasLedge: boolean;
  hasTexturePaint: boolean;
}): string => {
  const { tvUnitVariant = 'open box', tvWallPanellingVariant, hasLedge, hasTexturePaint } = selections;

  // Determine ledge folder
  const ledgeFolder = hasLedge ? 'ledge' : 'no ledge';
  const textureFolder = hasTexturePaint ? 'tp' : 'no tp';

  // Build the folder path
  const folderPath = `${ledgeFolder}_${textureFolder}`;

  // Determine TV Unit variant folder
  const tvUnitFolder = tvUnitVariant === 'Profile Shutter' ? 'profile shutter' : 'open box';

  // Determine the filename
  let filename = tvUnitVariant === 'Profile Shutter' ? 'profile shutter' : 'open box';

  // Add panel variant suffix if selected
  if (tvWallPanellingVariant === 'Green Stone 1') {
    filename += '_gs1';
  } else if (tvWallPanellingVariant === 'Green Stone 2') {
    filename += '_gs2';
  }

  // Add ledge suffix if selected
  if (hasLedge) {
    filename += '_ledge';
  }

  // Add texture paint suffix if selected
  if (hasTexturePaint) {
    filename += '_tp';
  }

  filename += '.png';

  return `/renders/customise/${folderPath}/${tvUnitFolder}/${filename}`;
};

// Templates - Adjusted to fit budget brackets (8-12L, 12-18L, 18-25L, 25L+)
export const TEMPLATES: Template[] = [];

// products catalog
export const TEMPLATE_PRODUCT_CONFIG: TemplateProductConfig[] = [];

// To get category name based on template id and room
export const getCategoryName = (templateId: string, room: string): string => {
  const products = getTemplateProducts(templateId);
  const product = products.find(p => p.room === room);
  return product?.category || '';
};

// Helper to get all products for a template
export const getTemplateProducts = (templateId: string): TemplateProduct[] => {
  const config = TEMPLATE_PRODUCT_CONFIG.find(c => c.templateId === templateId);
  return config?.products || [];
};

// Helper to get products for a specific room
export const getProductsByRoom = (templateId: string, room: string): TemplateProduct[] => {
  const products = getTemplateProducts(templateId);
  return products.filter(p => p.room === room || (p.category === 'TV Wall' && room === 'Living Room'));
};

// Helper to get a single product
export const getProduct = (templateId: string, productId: string): TemplateProduct | undefined => {
  const products = getTemplateProducts(templateId);
  return products.find(p => p.productId === productId);
};

// Helper to generate room preview image dynamically
export const generateRoomPreviewImage = (
  templateId: string,
  room: string,
  selections: any
): string => {


  // Default fallback to static room image
  const templateImages = ROOM_IMAGES.find(t => t.templateId === templateId);
  return templateImages?.rooms[room] || '/renders/placeholder.png';
};

// Get Default Cart Items for a Template
export const getDefaultCartItems = (templateId: string): CartItem[] => {
  const catalog = TEMPLATE_PRODUCT_CONFIG.find(c => c.templateId === templateId);
  if (!catalog) return [];

  return catalog.defaultCartItems.map((item, index) => {
    const product = catalog.products.find(p => p.productId === item.productId);
    if (!product) return null;

    const variant = item.variantName
      ? product.variants?.find(v => v.name === item.variantName)
      : null;

    const unitPrice = product.basePrice + (variant?.priceModifier || 0);

    return {
      id: `item-${templateId}-${index}`,
      productId: item.productId,
      name: product.name,
      category: product.category,
      room: product.room,
      qty: item.qty,
      unitPrice: unitPrice,
      variantName: item.variantName || '',
      imageUrl: product.imageUrl
    };
  }).filter(item => item !== null) as CartItem[];
};

export const BUDGET_THRESHOLD_PERCENT = 0.05;
