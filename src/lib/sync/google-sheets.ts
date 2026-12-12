import Papa from 'papaparse';
import { z } from 'zod';
import { normalizeText } from '@/lib/chile/format';
import type { SaleConditionCode } from '@/lib/regulatory/isp';

const BLOCKED_REFERENCE_DOMAINS = ['cdn.shopify.com/s/files/1/0024/6058/1940'];

const CATEGORY_PLACEHOLDER_MAP: Record<string, string> = {
  dermocosmetica: '/placeholders/dermocosmetica.svg',
  'cuidado capilar': '/placeholders/cuidado-capilar.svg',
  'cuidado personal': '/placeholders/cuidado-personal.svg',
  'insumos & higiene': '/placeholders/insumos-higiene.svg',
  vitaminas: '/placeholders/vitaminas-bienestar.svg',
  suplementos: '/placeholders/vitaminas-bienestar.svg',
  medicamentos: '/placeholders/medicamentos-isp.svg',
};

const sheetRowSchema = z.object({
  // Columnas clásicas
  Producto: z.string().optional(),
  Variantes: z.string().optional(),
  Categoría: z.string().optional(),
  Categoria: z.string().optional(),
  'Foto del artículo': z.string().optional(),
  Imagen: z.string().optional(),
  Precio: z.union([z.string(), z.number()]).optional(),
  PrecioAnterior: z.union([z.string(), z.number()]).optional(),
  Stock: z.union([z.string(), z.number()]).optional(),
  Descripción: z.string().optional(),
  Descripcion: z.string().optional(),
  Marca: z.string().optional(),
  SKU: z.string().optional(),
  CondicionVenta: z.string().optional(),
  PrincipioActivo: z.string().optional(),
  // Columnas WooCommerce Digital Twin (español)
  Tipo: z.string().optional(),
  Nombre: z.string().optional(),
  Publicado: z.union([z.string(), z.number()]).optional(),
  'Descripción corta': z.string().optional(),
  'Descripcion corta': z.string().optional(),
  'En inventario?': z.union([z.string(), z.number()]).optional(),
  Inventario: z.union([z.string(), z.number()]).optional(),
  'Precio rebajado': z.union([z.string(), z.number()]).optional(),
  'Precio normal': z.union([z.string(), z.number()]).optional(),
  Categorías: z.string().optional(),
  Categorias: z.string().optional(),
  Imágenes: z.string().optional(),
  Imagenes: z.string().optional(),
  'Nombre del atributo 1': z.string().optional(),
  'Valor(es) del atributo 1': z.string().optional(),
  'Meta: _condicion_isp': z.string().optional(),
});

export interface ParsedSheetVariant {
  sku: string;
  label: string;
  priceClp: number;
  compareAtClp: number | null;
  stock: number;
}

export interface ParsedSheetProduct {
  slug: string;
  name: string;
  categoryName: string;
  categoryPath: string;
  brandName: string | null;
  activeIngredient: string | null;
  saleCondition: SaleConditionCode;
  imageUrl: string;
  images: string[];
  shortDescription: string | null;
  description: string;
  variants: ParsedSheetVariant[];
}

function slugify(value: string): string {
  return normalizeText(value)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseClpValue(raw: string | number | undefined): number {
  if (typeof raw === 'number') return Math.max(0, Math.round(raw));
  if (!raw) return 0;
  const firstSegment = raw.split('-')[0] ?? raw;
  const digits = firstSegment.replace(/[^0-9]/g, '');
  return digits ? parseInt(digits, 10) : 0;
}

function resolveCategoryPath(categoryName: string, productName = ''): string {
  const norm = normalizeText(`${categoryName} ${productName}`);

  // Dermocosmética (subcategorías específicas primero)
  if (norm.includes('despigment') || norm.includes('mancha') || norm.includes('melasma')) {
    return 'dermocosmetica/rostro/despigmentantes';
  }
  if (norm.includes('antiacne') || norm.includes('acne') || norm.includes('effaclar') || norm.includes('imperfeccion')) {
    return 'dermocosmetica/rostro/antiacne';
  }
  if (norm.includes('limpieza') || norm.includes('micelar') || norm.includes('limpiador') || norm.includes('desmaquill')) {
    return 'dermocosmetica/rostro/limpieza-facial';
  }
  if (norm.includes('antiedad') || norm.includes('arruga') || norm.includes('retinol') || norm.includes('hyaluron') || norm.includes('rejuvenec') || norm.includes('serum')) {
    return 'dermocosmetica/rostro/antiedad';
  }
  if (norm.includes('solar') || norm.includes('fotoprotect') || norm.includes('fps') || norm.includes('spf')) {
    if (norm.includes('corporal') || norm.includes('cuerpo')) {
      return 'dermocosmetica/proteccion-solar/corporal';
    }
    return 'dermocosmetica/proteccion-solar/facial';
  }
  if (norm.includes('reparador') || norm.includes('cicalfate') || norm.includes('cicaplast') || norm.includes('corporal')) {
    return 'dermocosmetica/cuerpo/reparadores';
  }
  if (norm.includes('rostro') || norm.includes('facial')) {
    return 'dermocosmetica/rostro';
  }
  if (norm.includes('dermo')) {
    return 'dermocosmetica';
  }

  // Cuidado Capilar
  if (norm.includes('shampoo')) return 'cuidado-capilar/lavado-nutricion/shampoos';
  if (norm.includes('acondicionador') || norm.includes('balsamo')) {
    return 'cuidado-capilar/lavado-nutricion/acondicionadores';
  }
  if (norm.includes('oleo') || norm.includes('aceite capilar')) {
    return 'cuidado-capilar/tratamientos/oleos';
  }
  if (norm.includes('anticaida') || norm.includes('caida')) {
    return 'cuidado-capilar/tratamientos/anticaida';
  }
  if (norm.includes('capilar')) return 'cuidado-capilar';

  // Cuidado Personal e Insumos
  if (norm.includes('espuma') || norm.includes('gel de afeitar')) {
    return 'cuidado-personal/afeitado/espumas-geles';
  }
  if (norm.includes('afeit') || norm.includes('mach') || norm.includes('repuesto') || norm.includes('rasur')) {
    return 'cuidado-personal/afeitado/maquinas-repuestos';
  }
  if (norm.includes('alcohol') || norm.includes('antisept') || norm.includes('higieniz')) {
    return 'cuidado-personal/insumos-botiquin/antisepticos';
  }
  if (norm.includes('algodon') || norm.includes('torula') || norm.includes('gasa') || norm.includes('parche') || norm.includes('curacion')) {
    return 'cuidado-personal/insumos-botiquin/curaciones';
  }
  if (norm.includes('insumo') || norm.includes('higiene') || norm.includes('botiquin')) {
    return 'cuidado-personal/insumos-botiquin';
  }
  if (norm.includes('personal')) return 'cuidado-personal';

  // Vitaminas y Bienestar
  if (norm.includes('magnesio')) return 'vitaminas-bienestar/vitaminas-minerales/magnesio';
  if (norm.includes('vitamina')) return 'vitaminas-bienestar/vitaminas-minerales/vitaminas-c-d';
  if (norm.includes('omega') || norm.includes('probiot')) {
    return 'vitaminas-bienestar/fitoterapia-suplementos/omega-probioticos';
  }
  if (norm.includes('suplement') || norm.includes('fitoterap') || norm.includes('bienestar')) {
    return 'vitaminas-bienestar';
  }

  // Medicamentos
  if (norm.includes('analges') || norm.includes('paracetamol') || norm.includes('ibuprofeno')) {
    return 'medicamentos/uso-frecuente/analgesicos';
  }
  if (norm.includes('respirat') || norm.includes('antialerg') || norm.includes('loratadina')) {
    return 'medicamentos/uso-frecuente/respiratorio';
  }
  if (norm.includes('metabol') || norm.includes('diabet')) {
    return 'medicamentos/cronicos/metabolico';
  }
  if (norm.includes('cardio') || norm.includes('presion') || norm.includes('losartan')) {
    return 'medicamentos/cronicos/cardiovascular';
  }
  if (norm.includes('medicamento') || norm.includes('isp')) return 'medicamentos';

  return 'dermocosmetica';
}

function normalizeGoogleDriveImageUrl(url: string): string {
  const fileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (fileMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${fileMatch[1]}`;
  }
  const openMatch = url.match(/drive\.google\.com\/(?:open|uc)\?[^#]*\bid=([a-zA-Z0-9_-]+)/i);
  if (openMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${openMatch[1]}`;
  }
  return url;
}

export function sanitizeProductImageUrl(
  rawUrl: string | undefined,
  categoryName: string,
  sku?: string,
): string {
  const normCategory = normalizeText(categoryName);
  const skuFallback =
    sku && /^FV-\d{3}$/i.test(sku.trim())
      ? `/products/${sku.trim().toLowerCase()}.jpg`
      : null;
  const fallback =
    skuFallback ??
    Object.entries(CATEGORY_PLACEHOLDER_MAP).find(([key]) => normCategory.includes(key))?.[1] ??
    '/placeholders/dermocosmetica.svg';

  const trimmed = (rawUrl ?? '').trim();
  if (!trimmed) return fallback;

  if (trimmed.startsWith('/placeholders/') || trimmed.startsWith('/products/')) {
    return trimmed;
  }

  const normalized = normalizeGoogleDriveImageUrl(trimmed);

  const isBlockedReference = BLOCKED_REFERENCE_DOMAINS.some((domain) =>
    normalized.toLowerCase().includes(domain),
  );
  if (isBlockedReference) {
    return fallback;
  }

  try {
    const parsed = new URL(normalized);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return fallback;
  }

  return fallback;
}

function parseSaleCondition(raw: string | undefined, categoryName: string): SaleConditionCode {
  const norm = normalizeText(raw ?? '');
  if (norm === 'otc_direct' || norm.includes('venta directa') || norm === 'otc') {
    return 'OTC_DIRECT';
  }
  if (norm === 'rx_simple' || norm.includes('receta simple')) return 'RX_SIMPLE';
  if (norm === 'rx_retained' || norm.includes('receta retenida')) return 'RX_RETAINED';
  if (norm === 'rx_check_blocked' || norm.includes('receta cheque')) return 'RX_CHECK_BLOCKED';
  if (normalizeText(categoryName).includes('medicamento')) return 'OTC_DIRECT';
  return 'NON_PHARMA';
}

function parseBooleanFlag(raw: string | number | undefined, defaultValue: boolean): boolean {
  if (raw === undefined || raw === null) return defaultValue;
  const s = String(raw).trim().toLowerCase();
  if (!s) return defaultValue;
  if (s === '0' || s === 'false' || s === 'no' || s === 'off') return false;
  if (s === '1' || s === 'true' || s === 'si' || s === 'sí' || s === 'yes') return true;
  return defaultValue;
}

/**
 * Parsea un CSV de Google Sheets tanto en formato clásico
 * (`Producto`, `Variantes`, `Categoría`, `Foto del artículo`, `Precio`, `Stock`, `Descripción`)
 * como en formato Digital Twin WooCommerce en español
 * (`SKU`, `Nombre`, `Publicado`, `Precio normal`, `Precio rebajado`, `Inventario`, `Categorías`, `Imágenes`, `Meta: _condicion_isp`).
 */
export function parseInventoryCsv(csvText: string): ParsedSheetProduct[] {
  const parsed = Papa.parse<Record<string, unknown>>(csvText, {
    header: true,
    skipEmptyLines: true,
  });

  const grouped = new Map<string, ParsedSheetProduct>();
  let lastProductName = '';
  let rowIndex = 0;

  for (const rawRow of parsed.data) {
    rowIndex += 1;
    const result = sheetRowSchema.safeParse(rawRow);
    if (!result.success) continue;

    const row = result.data;

    // Si la columna Publicado existe y es 0/false/no, se omite el producto
    if (!parseBooleanFlag(row.Publicado, true)) {
      continue;
    }

    const rawName = (row.Nombre ?? row.Producto ?? '').trim();
    if (rawName) lastProductName = rawName;
    if (!lastProductName) continue;

    const rawCategory = (
      row['Categorías'] ??
      row.Categorias ??
      row['Categoría'] ??
      row.Categoria ??
      'Dermocosmética'
    ).trim();
    // WooCommerce permite "Categoría > Subcategoría, Otra"; tomamos la primera categoría principal
    const primaryCategorySegment =
      rawCategory.split(',')[0]?.split('>')[0]?.trim() || 'Dermocosmética';

    const variantLabel =
      (row['Valor(es) del atributo 1'] ?? row.Variantes ?? 'Unidad').trim() || 'Unidad';

    // Precios: si es formato WooCommerce, Precio rebajado es el precio vigente y Precio normal el compareAt
    const regularPrice = parseClpValue(row['Precio normal']);
    const salePrice = parseClpValue(row['Precio rebajado']);
    let priceClp: number;
    let compareAtClp: number | null;

    if (regularPrice > 0 || salePrice > 0) {
      if (salePrice > 0 && regularPrice > salePrice) {
        priceClp = salePrice;
        compareAtClp = regularPrice;
      } else {
        priceClp = salePrice > 0 ? salePrice : regularPrice;
        compareAtClp = null;
      }
    } else {
      priceClp = parseClpValue(row.Precio);
      const compareAtRaw = parseClpValue(row.PrecioAnterior);
      compareAtClp = compareAtRaw > priceClp ? compareAtRaw : null;
    }

    const inStockFlag = parseBooleanFlag(row['En inventario?'], true);
    const rawStockValue = row.Inventario ?? row.Stock ?? '0';
    const parsedStock = Math.max(0, parseInt(String(rawStockValue).trim(), 10) || 0);
    const stock = inStockFlag ? parsedStock : 0;

    const shortDescription = (row['Descripción corta'] ?? row['Descripcion corta'] ?? '').trim();
    const description = (row['Descripción'] ?? row.Descripcion ?? shortDescription).trim();

    const rawImagesField = (
      row['Imágenes'] ??
      row.Imagenes ??
      row['Foto del artículo'] ??
      row.Imagen ??
      ''
    ).trim();

    const rawImageList = rawImagesField
      ? rawImagesField
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
      : [];

    const slug = slugify(lastProductName) || `producto-${rowIndex}`;
    const sku = (row.SKU ?? `GS-${slug.slice(0, 18).toUpperCase()}-${rowIndex}`).trim();

    const sanitizedImages = rawImageList.map((url) =>
      sanitizeProductImageUrl(url, primaryCategorySegment, sku),
    );
    const imageUrl =
      sanitizedImages[0] ?? sanitizeProductImageUrl(undefined, primaryCategorySegment, sku);
    const images = sanitizedImages.length > 0 ? sanitizedImages : [imageUrl];
    const saleConditionRaw = row['Meta: _condicion_isp'] ?? row.CondicionVenta;

    const existing = grouped.get(slug);
    if (existing) {
      existing.variants.push({ sku, label: variantLabel, priceClp, compareAtClp, stock });
      continue;
    }

    grouped.set(slug, {
      slug,
      name: lastProductName,
      categoryName: primaryCategorySegment,
      categoryPath: resolveCategoryPath(rawCategory, lastProductName),
      brandName: row.Marca?.trim() || null,
      activeIngredient: row.PrincipioActivo?.trim() || null,
      saleCondition: parseSaleCondition(saleConditionRaw, primaryCategorySegment),
      imageUrl,
      images,
      shortDescription: shortDescription || null,
      description:
        description || 'Producto administrado desde planilla de inventario Farmacias Vertical.',
      variants: [{ sku, label: variantLabel, priceClp, compareAtClp, stock }],
    });
  }

  return [...grouped.values()];
}

export async function fetchGoogleSheetsInventory(
  csvUrl: string,
  revalidateSeconds = 60,
): Promise<ParsedSheetProduct[]> {
  const parsedUrl = new URL(csvUrl);
  if (parsedUrl.protocol !== 'https:') {
    throw new Error('GOOGLE_SHEETS_CSV_URL debe usar protocolo HTTPS.');
  }

  const response = await fetch(parsedUrl.toString(), {
    next: { revalidate: revalidateSeconds },
  });
  if (!response.ok) {
    throw new Error(`Error al obtener planilla CSV: HTTP ${response.status}`);
  }
  const buffer = await response.arrayBuffer();
  const csvText = new TextDecoder('utf-8').decode(buffer);
  return parseInventoryCsv(csvText);
}
