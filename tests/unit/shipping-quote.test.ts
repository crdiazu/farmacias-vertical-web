import { describe, expect, it } from 'vitest';
import {
  calculateShippingQuotes,
  estimateOrderWeightKg,
  haversineRoadKm,
} from '@/lib/shipping/quote-engine';

describe('Cotizador de Última Milla desde Río Claro 1450, Peñalolén', () => {
  it('calcula distancia vial y entrega opción Express Hoy para comunas cercanas a Peñalolén', async () => {
    const km = haversineRoadKm(-33.4725, -70.5332, -33.4569, -70.5978); // Peñalolén -> Ñuñoa
    expect(km).toBeGreaterThan(5);
    expect(km).toBeLessThan(15);

    const res = await calculateShippingQuotes({
      regionCode: 'RM',
      comunaName: 'Ñuñoa',
      subtotalClp: 18990,
      totalUnits: 2,
    });

    expect(res.distanceKm).not.toBeNull();
    const express = res.quotes.find((q) => q.id === 'express-last-mile-km');
    expect(express).toBeDefined();
    expect(express!.priceClp).toBeGreaterThanOrEqual(2490);
  });

  it('aplica envío gratis RM estándar sobre $30.000 y recargo por peso en regiones', async () => {
    const rmFree = await calculateShippingQuotes({
      regionCode: 'RM',
      comunaName: 'Peñalolén',
      subtotalClp: 35000,
      totalUnits: 1,
    });
    const standardRm = rmFree.quotes.find((q) => q.id === 'rm-standard-delivery');
    expect(standardRm?.priceClp).toBe(0);

    expect(estimateOrderWeightKg(10)).toBeGreaterThan(2);
    const regional = await calculateShippingQuotes({
      regionCode: 'X',
      comunaName: 'Castro',
      subtotalClp: 22000,
      totalUnits: 10,
    });
    const starkenDom = regional.quotes.find((q) => q.id === 'starken-domicilio');
    const starkenSuc = regional.quotes.find((q) => q.id === 'starken-sucursal');
    expect(starkenDom).toBeDefined();
    expect(starkenSuc).toBeDefined();
    expect(starkenSuc!.priceClp).toBeLessThan(starkenDom!.priceClp);
  });
});
