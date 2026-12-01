import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { GET as getGoogleShoppingFeed } from '@/app/feed/google-shopping.xml/route';
import { SEED_CATEGORIES_FLAT, SEED_PRODUCTS } from '@/lib/data/seed-catalog';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  calculateShippingClp,
  type SavedOrderRecord,
} from '@/lib/orders/whatsapp-order';
import { getCategoryEditorialContent } from '@/lib/seo/category-editorial';

describe('Fase 1: Catálogo Real, Google Shopping XML, SEO/GEO Categorías y Checkout WhatsApp', () => {
  it('incluye al menos 50 productos reales con fotografías limpias y descripciones completas', () => {
    const commercialProducts = SEED_PRODUCTS.filter((p) => p.saleCondition === 'NON_PHARMA');
    expect(commercialProducts.length).toBeGreaterThanOrEqual(50);

    for (const product of commercialProducts) {
      expect(product.isPlaceholder).toBe(false);
      expect(product.imageUrl.startsWith('/products/')).toBe(true);
      expect(product.description.length).toBeGreaterThan(80);
      expect(product.description).not.toContain('.fil Crema');
      const diskPath = path.join(process.cwd(), 'public', product.imageUrl);
      expect(fs.existsSync(diskPath)).toBe(true);
    }
  });

  it('genera feed XML válido para Google Merchant Center excluyendo fármacos bloqueados PRE_ISP', async () => {
    const response = await getGoogleShoppingFeed();
    expect(response.status).toBe(200);
    const xml = await response.text();
    expect(xml).toContain('xmlns:g="http://base.google.com/ns/1.0"');
    expect(xml).toContain('<g:id>FV-007</g:id>');
    expect(xml).toContain('<g:id>FV-042</g:id>');
    expect(xml).not.toContain('<g:id>FV-MED-001</g:id>');
  });

  it('genera texto SEO GEO y exactamente 10 preguntas frecuentes para cada categoría', () => {
    for (const cat of SEED_CATEGORIES_FLAT) {
      const editorial = getCategoryEditorialContent(cat.path, cat.name, 8);
      expect(editorial.faqs).toHaveLength(10);
      expect(editorial.whatTheyDoParagraphs.length).toBeGreaterThanOrEqual(2);
      expect(editorial.geoCoverageParagraph).toContain('Starken');
      expect(editorial.geoCoverageParagraph).toContain('Blue Express');
    }

    const antiedad = getCategoryEditorialContent(
      'dermocosmetica/rostro/antiedad',
      'Antiedad y Firmeza',
      10,
    );
    expect(antiedad.metaTitle.toLowerCase()).toContain('antiedad');
    expect(antiedad.faqs).toHaveLength(10);
  });

  it('calcula despacho Starken/Blue Express y construye mensaje estructurado de WhatsApp', () => {
    expect(calculateShippingClp('STORE_PICKUP', 15000)).toBe(0);
    expect(calculateShippingClp('LOCAL_DELIVERY', 32000, 'RM')).toBe(0);
    expect(calculateShippingClp('LOCAL_DELIVERY', 18000, 'RM')).toBe(3490);
    expect(calculateShippingClp('NATIONAL_COURIER', 25000, 'IV')).toBe(4990);
    expect(calculateShippingClp('NATIONAL_COURIER', 25000, 'X')).toBe(6490);

    const sampleOrder: SavedOrderRecord = {
      orderNumber: 'FV-20261130-4821',
      createdAt: '2026-11-30T19:30:00.000Z',
      customerName: 'Paulina Ejemplo',
      customerRut: '12.345.678-5',
      customerPhone: '+56 9 9876 5432',
      customerEmail: 'cliente@ejemplo.cl',
      deliveryMethod: 'NATIONAL_COURIER',
      courierPartner: 'STARKEN',
      courierDestinationType: 'DOMICILIO',
      regionCode: 'IV',
      regionName: 'Coquimbo',
      comunaName: 'Ovalle',
      streetAddress: 'Calle Independencia 450',
      paymentMethod: 'BANK_TRANSFER',
      subtotalClp: 45990,
      shippingClp: 4990,
      totalClp: 50980,
      persistedInDb: false,
      items: [
        {
          variantId: 'var-fv-003',
          productId: 'prod-fv-003',
          slug: 'eucerin-hyaluron-filler-epigenetic-serum-30ml',
          name: 'Eucerin Hyaluron-Filler Epigenetic Serum Antiedad 30 mL',
          variantLabel: 'Frasco 30 mL',
          brandName: 'Eucerin',
          unitPriceClp: 45990,
          quantity: 1,
          imageUrl: '/products/fv-003.webp',
          saleCondition: 'NON_PHARMA',
        },
      ],
    };

    const msg = buildWhatsAppOrderMessage(sampleOrder);
    expect(msg.startsWith('https://farmacias-vertical-web.vercel.app/p/')).toBe(true);
    expect(msg).toContain('FV-20261130-4821');
    expect(msg).toContain('Starken');
    expect(msg).toContain('Ovalle, Coquimbo');
    expect(msg).toContain('Eucerin Hyaluron-Filler Epigenetic Serum Antiedad 30 mL');

    const url = buildWhatsAppUrl('56900000000', msg);
    expect(url.startsWith('https://wa.me/56949438288?text=')).toBe(true);
  });
});
