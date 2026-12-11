import { describe, expect, it } from 'vitest';
import { parseInventoryCsv, sanitizeProductImageUrl } from '@/lib/sync/google-sheets';

describe('Adaptador Google Sheets CSV', () => {
  it('agrupa variantes y sanitiza URLs del dominio de referencia bloqueado', () => {
    const csv = [
      'Producto,Variantes,Categoría,Foto del artículo,Precio,Stock,Descripción',
      '"Citrato de Magnesio","Frasco 60 cápsulas","Vitaminas","https://cdn.shopify.com/s/files/1/0024/6058/1940/files/demo.jpg?v=1","$12.900","15","Descripción propia 1"',
      '"Citrato de Magnesio","Frasco 120 cápsulas","Vitaminas","https://cdn.shopify.com/s/files/1/0024/6058/1940/files/demo.jpg?v=1","$21.900","8","Descripción propia 1"',
      '"Crema Propia","Tubo 50 mL","Dermocosmética","https://farmaciasvertical.cl/media/crema.webp","8990","10","Crema propia"',
    ].join('\n');

    const products = parseInventoryCsv(csv);
    expect(products).toHaveLength(2);

    const magnesio = products[0]!;
    expect(magnesio.variants).toHaveLength(2);
    expect(magnesio.variants[0]?.priceClp).toBe(12900);
    expect(magnesio.variants[1]?.priceClp).toBe(21900);
    expect(magnesio.imageUrl).toBe('/placeholders/vitaminas-bienestar.svg');

    const crema = products[1]!;
    expect(crema.imageUrl).toBe('https://farmaciasvertical.cl/media/crema.webp');
  });

  it('reemplaza URLs inseguras (http o inválidas) por placeholder local de categoría', () => {
    expect(sanitizeProductImageUrl('http://inseguro.cl/a.jpg', 'Cuidado Capilar')).toBe(
      '/placeholders/cuidado-capilar.svg',
    );
    expect(sanitizeProductImageUrl('', 'Insumos & Higiene')).toBe(
      '/placeholders/insumos-higiene.svg',
    );
  });

  it('soporta columnas Digital Twin WooCommerce, precios rebajados, Publicado=0 y enlaces de Google Drive', () => {
    const csv = [
      '"SKU","Tipo","Nombre","Publicado","Descripción corta","Descripción","En inventario?","Inventario","Precio rebajado","Precio normal","Categorías","Imágenes","Nombre del atributo 1","Valor(es) del atributo 1","Meta: _condicion_isp"',
      '"FV-001","simple","Avene Cicalfate crema x 40 mL","1","Crema reparadora","Crema reparadora larga","1","12","7990","8990","Dermocosmética","https://drive.google.com/file/d/1AbCdEfGhIjKlMnOp/view?usp=sharing","Presentación","40 mL","Venta Libre"',
      '"FV-002","simple","Producto Oculto","0","No publicar","No publicar","1","5","","15000","Dermocosmética","https://farmaciasvertical.cl/foto.jpg","Presentación","Unidad","Venta Libre"',
      '"FV-003","simple","Amoxicilina 500mg","1","Antibiótico","Antibiótico receta","0","20","","4990","Medicamentos","https://farmaciasvertical.cl/amoxi.jpg","Presentación","21 cápsulas","Receta Simple"',
    ].join('\n');

    const products = parseInventoryCsv(csv);
    expect(products).toHaveLength(2);

    const avene = products[0]!;
    expect(avene.name).toBe('Avene Cicalfate crema x 40 mL');
    expect(avene.imageUrl).toBe('https://lh3.googleusercontent.com/d/1AbCdEfGhIjKlMnOp');
    expect(avene.variants[0]).toEqual({
      sku: 'FV-001',
      label: '40 mL',
      priceClp: 7990,
      compareAtClp: 8990,
      stock: 12,
    });
    expect(avene.saleCondition).toBe('NON_PHARMA');

    const amoxi = products[1]!;
    expect(amoxi.saleCondition).toBe('RX_SIMPLE');
    expect(amoxi.variants[0]?.stock).toBe(0);
    expect(amoxi.variants[0]?.priceClp).toBe(4990);
    expect(amoxi.variants[0]?.compareAtClp).toBeNull();
  });
});
