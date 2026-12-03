import { ImageSourcePropType } from 'react-native';

import rawCatalog from '@/config/shop-products.json';

export type ShopCategory =
  | 'all'
  | 'mosfet'
  | 'ic'
  | 'relay'
  | 'passive'
  | 'module';

export type ShopCategoryMeta = {
  id: ShopCategory;
  labelEn: string;
  labelHi: string;
  icon: string;
};

export type ShopProduct = {
  id: string;
  sku: string;
  partNumber: string;
  name: string;
  nameHi: string;
  brand: string;
  category: Exclude<ShopCategory, 'all'>;
  packageType: string;
  priceInr: number;
  mrpInr?: number;
  unit: string;
  unitHi: string;
  minOrderQty: number;
  stockQty: number;
  inStock: boolean;
  rating?: number;
  reviewCount?: number;
  imageKey?: string;
  thumbnail: string;
  images: string[];
  compatibleWith: string[];
  highlights: string[];
  highlightsHi: string[];
  specs: Record<string, string>;
  description: string;
  descriptionHi: string;
};

export type ShopCatalog = {
  schemaVersion: number;
  updatedAt: string;
  currency: string;
  currencySymbol: string;
  shop: {
    name: string;
    phone: string;
    whatsapp: string;
    email: string;
  };
  categories: ShopCategoryMeta[];
  products: ShopProduct[];
};

export const LOCAL_SHOP_IMAGES: Record<string, ImageSourcePropType> = {
  soic8: require('@/assets/shop/soic8.webp'),
  soic16: require('@/assets/shop/soic16.webp'),
  sot23: require('@/assets/shop/sot23.webp'),
  dpak7805: require('@/assets/shop/dpak7805.webp'),
  dip28: require('@/assets/shop/dip28.webp'),
  icbase: require('@/assets/shop/icbase.webp'),
  resistor: require('@/assets/shop/resistor.webp'),
  dip16: require('@/assets/shop/dip16.webp'),
  capacitor: require('@/assets/shop/capacitor.webp'),
  relay: require('@/assets/shop/relay.webp'),
  fan: require('@/assets/shop/fan.webp'),
  mosfet: require('@/assets/shop/mosfet.webp'),
  'diode-1n4148': require('@/assets/shop/diode-1n4148.webp'),
  'diode-1n4007': require('@/assets/shop/diode-1n4007.webp'),
  bd139: require('@/assets/shop/bd139.webp'),
};

const VALID_CATEGORIES = new Set<Exclude<ShopCategory, 'all'>>([
  'mosfet',
  'ic',
  'relay',
  'passive',
  'module',
]);

const DEFAULT_CATEGORIES: ShopCategoryMeta[] = [
  { id: 'all', labelEn: 'All Parts', labelHi: 'सभी पार्ट्स', icon: 'th-large' },
  { id: 'ic', labelEn: 'ICs & Regulators', labelHi: 'ICs व रेगुलेटर', icon: 'microchip' },
  { id: 'mosfet', labelEn: 'MOSFET & Transistors', labelHi: 'MOSFET व ट्रांजिस्टर', icon: 'bolt' },
  { id: 'passive', labelEn: 'Caps, Diodes & Resistors', labelHi: 'कैपेसिटर, डायोड व रेजिस्टर', icon: 'sliders' },
  { id: 'relay', labelEn: 'Relays', labelHi: 'रिले', icon: 'exchange' },
  { id: 'module', labelEn: 'IC Bases & Fans', labelHi: 'IC बेस व फैन', icon: 'cogs' },
];

function asStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    : [];
}

function asSpecsMap(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const result: Record<string, string> = {};
  for (const [k, v] of Object.entries(value)) {
    if (typeof k === 'string' && k.trim() && (typeof v === 'string' || typeof v === 'number')) {
      result[k.trim()] = String(v);
    }
  }
  return result;
}

/**
 * Validates and normalizes the shop catalog JSON. Designed so the exact same
 * JSON payload can come either from bundled `config/shop-products.json` or from
 * a future remote server endpoint.
 */
export function parseShopCatalog(input: unknown): ShopCatalog {
  const root = input && typeof input === 'object' ? (input as Record<string, unknown>) : {};
  const rawShop = root.shop && typeof root.shop === 'object' ? (root.shop as Record<string, unknown>) : {};
  const seenIds = new Set<string>();

  const products: ShopProduct[] = Array.isArray(root.products)
    ? root.products.flatMap((row): ShopProduct[] => {
        if (!row || typeof row !== 'object') return [];
        const p = row as Record<string, unknown>;
        const id = typeof p.id === 'string' ? p.id.trim() : '';
        const name = typeof p.name === 'string' ? p.name.trim() : '';
        const partNumber = typeof p.partNumber === 'string' ? p.partNumber.trim() : '';
        const category = typeof p.category === 'string' ? p.category : '';
        const priceInr =
          typeof p.priceInr === 'number' && Number.isFinite(p.priceInr) && p.priceInr >= 0
            ? p.priceInr
            : -1;

        if (!id || !name || !partNumber || priceInr < 0 || seenIds.has(id)) return [];
        if (!VALID_CATEGORIES.has(category as Exclude<ShopCategory, 'all'>)) return [];

        seenIds.add(id);
        const mrpInr =
          typeof p.mrpInr === 'number' &&
          Number.isFinite(p.mrpInr) &&
          priceInr > 0 &&
          p.mrpInr > priceInr
            ? p.mrpInr
            : undefined;
        const rating =
          typeof p.rating === 'number' && Number.isFinite(p.rating) && p.rating > 0 && p.rating <= 5
            ? Number(p.rating.toFixed(1))
            : undefined;
        const reviewCount =
          typeof p.reviewCount === 'number' && Number.isSafeInteger(p.reviewCount) && p.reviewCount >= 0
            ? p.reviewCount
            : undefined;

        const images = asStringArray(p.images);
        const thumbnail =
          typeof p.thumbnail === 'string' && p.thumbnail.trim()
            ? p.thumbnail.trim()
            : images[0] ?? '';

        return [
          {
            id,
            sku: typeof p.sku === 'string' && p.sku.trim() ? p.sku.trim() : id.toUpperCase(),
            partNumber,
            name,
            nameHi: typeof p.nameHi === 'string' && p.nameHi.trim() ? p.nameHi.trim() : name,
            brand: typeof p.brand === 'string' && p.brand.trim() ? p.brand.trim() : 'MaliK Spares',
            category: category as Exclude<ShopCategory, 'all'>,
            packageType: typeof p.packageType === 'string' && p.packageType.trim() ? p.packageType.trim() : 'Standard',
            priceInr,
            mrpInr,
            unit: typeof p.unit === 'string' && p.unit.trim() ? p.unit.trim() : 'per piece',
            unitHi: typeof p.unitHi === 'string' && p.unitHi.trim() ? p.unitHi.trim() : 'प्रति पीस',
            minOrderQty:
              typeof p.minOrderQty === 'number' && Number.isSafeInteger(p.minOrderQty) && p.minOrderQty > 0
                ? p.minOrderQty
                : 1,
            stockQty:
              typeof p.stockQty === 'number' && Number.isSafeInteger(p.stockQty) && p.stockQty >= 0
                ? p.stockQty
                : 0,
            inStock: typeof p.inStock === 'boolean' ? p.inStock : true,
            rating,
            reviewCount,
            imageKey: typeof p.imageKey === 'string' && p.imageKey.trim() ? p.imageKey.trim() : undefined,
            thumbnail,
            images,
            compatibleWith: asStringArray(p.compatibleWith),
            highlights: asStringArray(p.highlights),
            highlightsHi: asStringArray(p.highlightsHi),
            specs: asSpecsMap(p.specs),
            description: typeof p.description === 'string' ? p.description.trim() : '',
            descriptionHi:
              typeof p.descriptionHi === 'string' && p.descriptionHi.trim()
                ? p.descriptionHi.trim()
                : typeof p.description === 'string'
                  ? p.description.trim()
                  : '',
          },
        ];
      })
    : [];

  const categories: ShopCategoryMeta[] = Array.isArray(root.categories)
    ? root.categories
        .filter(
          (c): c is ShopCategoryMeta =>
            !!c &&
            typeof c === 'object' &&
            typeof (c as ShopCategoryMeta).id === 'string' &&
            typeof (c as ShopCategoryMeta).labelEn === 'string',
        )
        .map((c) => ({
          id: c.id,
          labelEn: c.labelEn,
          labelHi: typeof c.labelHi === 'string' ? c.labelHi : c.labelEn,
          icon: typeof c.icon === 'string' ? c.icon : 'cube',
        }))
    : DEFAULT_CATEGORIES;

  return {
    schemaVersion: typeof root.schemaVersion === 'number' ? root.schemaVersion : 1,
    updatedAt: typeof root.updatedAt === 'string' ? root.updatedAt : '',
    currency: typeof root.currency === 'string' ? root.currency : 'INR',
    currencySymbol: typeof root.currencySymbol === 'string' ? root.currencySymbol : '₹',
    shop: {
      name: typeof rawShop.name === 'string' ? rawShop.name : 'MaliK Electronic Repair & Spares',
      phone: typeof rawShop.phone === 'string' ? rawShop.phone : '+91 96909 60104',
      whatsapp: typeof rawShop.whatsapp === 'string' ? rawShop.whatsapp : '919690960104',
      email: typeof rawShop.email === 'string' ? rawShop.email : 'muqaddasmalik781@gmail.com',
    },
    categories: categories.length > 0 ? categories : DEFAULT_CATEGORIES,
    products,
  };
}

export const SHOP_CATALOG: ShopCatalog = parseShopCatalog(rawCatalog);
export const SHOP_CATEGORIES: ShopCategoryMeta[] = SHOP_CATALOG.categories;
export const SHOP_PRODUCTS: ShopProduct[] = SHOP_CATALOG.products;

export function getShopProductById(id: string | undefined): ShopProduct | undefined {
  if (!id) return undefined;
  return SHOP_PRODUCTS.find((item) => item.id === id);
}

export function getSimilarShopProducts(product: ShopProduct, limit = 6): ShopProduct[] {
  return SHOP_PRODUCTS.filter(
    (item) => item.category === product.category && item.id !== product.id,
  ).slice(0, limit);
}

export function getDiscountPercent(product: ShopProduct): number | null {
  if (!product.mrpInr || product.priceInr <= 0 || product.mrpInr <= product.priceInr) return null;
  return Math.round(((product.mrpInr - product.priceInr) / product.mrpInr) * 100);
}

export function formatShopPrice(priceInr: number, isHindi = false): string {
  if (priceInr <= 0) {
    return isHindi ? 'कीमत पूछें' : 'Ask Price';
  }
  return `${SHOP_CATALOG.currencySymbol}${priceInr}`;
}
