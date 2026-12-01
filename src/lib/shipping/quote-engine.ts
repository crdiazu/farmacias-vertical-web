import { normalizeText } from '@/lib/chile/format';
import { getRegionByCode, type ShippingZone } from '@/lib/chile/regions';
import { getAppConfig } from '@/lib/config/env';

export interface ShippingQuoteRequest {
  regionCode: string;
  comunaName: string;
  streetAddress?: string;
  subtotalClp: number;
  totalUnits: number;
}

export interface ShippingQuoteOption {
  id: string;
  deliveryMethod: 'LOCAL_DELIVERY' | 'NATIONAL_COURIER';
  courierPartner?: 'STARKEN' | 'BLUE_EXPRESS';
  destinationType: 'DOMICILIO' | 'SUCURSAL';
  carrierName: string;
  serviceTitle: string;
  etaLabel: string;
  priceClp: number;
  originalPriceClp?: number;
  distanceKm?: number;
  badge?: string;
  source: 'uber_direct_api' | 'shipit_api' | 'geocoded_distance' | 'tariff_matrix';
}

export interface ShippingQuoteResult {
  weightKg: number;
  distanceKm: number | null;
  geocodedDisplay: string | null;
  quotes: ShippingQuoteOption[];
}

// Coordenadas de respaldo instantáneo para comunas de RM y capitales si el geocodificador externo tarda
const COMUNA_COORDS_FALLBACK: Record<string, { lat: number; lng: number }> = {
  santiago: { lat: -33.4489, lng: -70.6693 },
  providencia: { lat: -33.4314, lng: -70.6093 },
  'las condes': { lat: -33.4088, lng: -70.5671 },
  vitacura: { lat: -33.3869, lng: -70.5753 },
  nunoa: { lat: -33.4569, lng: -70.5978 },
  'la reina': { lat: -33.4433, lng: -70.5356 },
  macul: { lat: -33.4891, lng: -70.5983 },
  penalolen: { lat: -33.4862, lng: -70.5378 },
  'la florida': { lat: -33.5227, lng: -70.5983 },
  'san miguel': { lat: -33.4988, lng: -70.6514 },
  'la cisterna': { lat: -33.535, lng: -70.6628 },
  'estacion central': { lat: -33.4627, lng: -70.6994 },
  maipu: { lat: -33.5106, lng: -70.7573 },
  pudahuel: { lat: -33.4414, lng: -70.7689 },
  quilicura: { lat: -33.3608, lng: -70.7289 },
  huechuraba: { lat: -33.3742, lng: -70.6369 },
  recoleta: { lat: -33.4061, lng: -70.6422 },
  independencia: { lat: -33.4153, lng: -70.6644 },
  'puente alto': { lat: -33.6117, lng: -70.5758 },
  'san bernardo': { lat: -33.5922, lng: -70.6997 },
  colina: { lat: -33.2036, lng: -70.6758 },
  lampa: { lat: -33.2861, lng: -70.8756 },
  buin: { lat: -33.7325, lng: -70.7428 },
  paine: { lat: -33.8117, lng: -70.7411 },
  talagante: { lat: -33.6664, lng: -70.9286 },
  melipilla: { lat: -33.6861, lng: -71.2147 },
  alhue: { lat: -34.0322, lng: -71.0989 },
};

export function estimateOrderWeightKg(totalUnits: number): number {
  const safeUnits = Math.max(1, totalUnits);
  return Number(Math.max(0.4, safeUnits * 0.24).toFixed(2));
}

export function haversineRoadKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const straightKm = 2 * R * Math.asin(Math.sqrt(a));
  // Factor vial urbano promedio en ciudades chilenas (1.32x sobre distancia lineal)
  return Number((straightKm * 1.32).toFixed(1));
}

async function geocodeChileAddress(
  streetAddress: string | undefined,
  comunaName: string,
  regionName: string,
): Promise<{ lat: number; lng: number; display: string } | null> {
  const cleanStreet = (streetAddress ?? '').trim();
  const queryParts = [cleanStreet, comunaName.trim(), regionName, 'Chile'].filter(Boolean);
  const query = queryParts.join(', ');

  if (cleanStreet.length >= 4) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2400);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=cl&q=${encodeURIComponent(
        query,
      )}`;
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'FarmaciasVerticalEcommerce/1.0 (contacto@farmaciasvertical.cl)',
          'Accept-Language': 'es-CL,es;q=0.9',
        },
        signal: controller.signal,
        cache: 'force-cache',
      });
      clearTimeout(timer);
      if (res.ok) {
        const json = (await res.json()) as Array<{
          lat: string;
          lon: string;
          display_name: string;
        }>;
        if (json[0]) {
          const lat = parseFloat(json[0].lat);
          const lng = parseFloat(json[0].lon);
          if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
            return { lat, lng, display: json[0].display_name };
          }
        }
      }
    } catch {
      clearTimeout(timer);
    }
  }

  const normComuna = normalizeText(comunaName);
  const fallback = COMUNA_COORDS_FALLBACK[normComuna];
  if (fallback) {
    return {
      lat: fallback.lat,
      lng: fallback.lng,
      display: `${comunaName}, ${regionName}`,
    };
  }
  return null;
}

async function tryUberDirectLiveQuote(
  pickupAddress: string,
  dropoffAddress: string,
): Promise<{ feeClp: number; durationMin: number } | null> {
  const config = getAppConfig();
  if (
    !config.UBER_DIRECT_CLIENT_ID ||
    !config.UBER_DIRECT_CLIENT_SECRET ||
    !config.UBER_DIRECT_CUSTOMER_ID
  ) {
    return null;
  }

  try {
    const tokenRes = await fetch('https://auth.uber.com/oauth/v2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: config.UBER_DIRECT_CLIENT_ID,
        client_secret: config.UBER_DIRECT_CLIENT_SECRET,
        grant_type: 'client_credentials',
        scope: 'eats.deliveries',
      }).toString(),
      cache: 'no-store',
    });
    if (!tokenRes.ok) return null;
    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) return null;

    const quoteRes = await fetch(
      `https://api.uber.com/v1/customers/${encodeURIComponent(
        config.UBER_DIRECT_CUSTOMER_ID,
      )}/delivery_quotes`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${tokenJson.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pickup_address: pickupAddress,
          dropoff_address: dropoffAddress,
        }),
        cache: 'no-store',
      },
    );
    if (!quoteRes.ok) return null;
    const quoteJson = (await quoteRes.json()) as {
      fee?: number;
      currency_type?: string;
      duration?: number;
    };
    if (typeof quoteJson.fee === 'number') {
      // En CLP Uber devuelve centavos o entero según cuenta; normalizamos redondeando a decenas
      const normalizedClp = quoteJson.fee > 50000 ? Math.round(quoteJson.fee / 100) : quoteJson.fee;
      return {
        feeClp: Math.max(1990, Math.round(normalizedClp / 10) * 10),
        durationMin: quoteJson.duration ?? 55,
      };
    }
  } catch {
    return null;
  }
  return null;
}

async function tryShipitLiveRates(
  comunaName: string,
  weightKg: number,
): Promise<ShippingQuoteOption[] | null> {
  const config = getAppConfig();
  if (!config.SHIPIT_EMAIL || !config.SHIPIT_API_TOKEN) {
    return null;
  }

  try {
    const res = await fetch('https://api.shipit.cl/v/rates', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/vnd.shipit.v4',
        'X-Shipit-Email': config.SHIPIT_EMAIL,
        'X-Shipit-Access-Token': config.SHIPIT_API_TOKEN,
      },
      body: JSON.stringify({
        parcel: {
          length: 20,
          width: 15,
          height: 10,
          weight: weightKg,
          origin_id: 308, // Santiago Centro referencial
          destiny_name: comunaName,
          type_of_destiny: 'domicilio',
        },
      }),
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      prices?: Array<{
        carrier?: string;
        price?: number;
        days?: number;
      }>;
    };
    if (!Array.isArray(data.prices) || data.prices.length === 0) return null;

    const mapped: ShippingQuoteOption[] = [];
    for (const rate of data.prices) {
      const carrierUpper = (rate.carrier ?? '').toUpperCase();
      if (!rate.price) continue;
      if (carrierUpper.includes('BLUE')) {
        mapped.push({
          id: 'shipit-bluex-dom',
          deliveryMethod: 'NATIONAL_COURIER',
          courierPartner: 'BLUE_EXPRESS',
          destinationType: 'DOMICILIO',
          carrierName: 'Blue Express',
          serviceTitle: 'Blue Express Priority a Domicilio',
          etaLabel: rate.days ? `${rate.days} días hábiles` : '24 a 72 hrs hábiles',
          priceClp: Math.round(rate.price),
          source: 'shipit_api',
        });
      } else if (carrierUpper.includes('STARKEN')) {
        mapped.push({
          id: 'shipit-starken-dom',
          deliveryMethod: 'NATIONAL_COURIER',
          courierPartner: 'STARKEN',
          destinationType: 'DOMICILIO',
          carrierName: 'Starken',
          serviceTitle: 'Starken Normal a Domicilio',
          etaLabel: rate.days ? `${rate.days} días hábiles` : '2 a 4 días hábiles',
          priceClp: Math.round(rate.price),
          source: 'shipit_api',
        });
      }
    }
    return mapped.length > 0 ? mapped : null;
  } catch {
    return null;
  }
}

function buildCourierMatrixQuotes(
  zone: ShippingZone,
  weightKg: number,
  subtotalClp: number,
): ShippingQuoteOption[] {
  const extraKg = Math.max(0, Math.ceil(weightKg - 1.5));
  const weightSurcharge = extraKg * 650;

  const baseBlueByZone: Record<ShippingZone, number> = {
    RM: 3690,
    CENTRO: 4690,
    NORTE_SUR: 5990,
    EXTREMA: 7990,
  };

  const baseStarkenByZone: Record<ShippingZone, number> = {
    RM: 3990,
    CENTRO: 4990,
    NORTE_SUR: 6490,
    EXTREMA: 8490,
  };

  const etaByZone: Record<ShippingZone, string> = {
    RM: '24 hrs hábiles',
    CENTRO: '1 a 2 días hábiles',
    NORTE_SUR: '2 a 4 días hábiles',
    EXTREMA: '4 a 6 días hábiles',
  };

  const freeRegional = (zone === 'RM' || zone === 'CENTRO') && subtotalClp >= 55000;

  const blueDomPrice = baseBlueByZone[zone] + weightSurcharge;
  const bluePickupPrice = Math.round(((blueDomPrice * 0.85) / 10)) * 10;
  const starkenDomPrice = baseStarkenByZone[zone] + weightSurcharge;
  const starkenAgencyPrice = Math.round(((starkenDomPrice * 0.84) / 10)) * 10;

  return [
    {
      id: 'bluex-domicilio',
      deliveryMethod: 'NATIONAL_COURIER',
      courierPartner: 'BLUE_EXPRESS',
      destinationType: 'DOMICILIO',
      carrierName: 'Blue Express',
      serviceTitle: 'Blue Express — Entrega en Domicilio',
      etaLabel: etaByZone[zone],
      priceClp: freeRegional ? 0 : blueDomPrice,
      originalPriceClp: freeRegional ? blueDomPrice : undefined,
      badge: freeRegional ? 'Envío Gratis' : 'Más económico',
      source: 'tariff_matrix',
    },
    {
      id: 'bluex-pickup',
      deliveryMethod: 'NATIONAL_COURIER',
      courierPartner: 'BLUE_EXPRESS',
      destinationType: 'SUCURSAL',
      carrierName: 'Blue Express',
      serviceTitle: 'Punto PickUp Blue Express / Copec',
      etaLabel: etaByZone[zone],
      priceClp: freeRegional ? 0 : bluePickupPrice,
      originalPriceClp: freeRegional ? bluePickupPrice : undefined,
      source: 'tariff_matrix',
    },
    {
      id: 'starken-domicilio',
      deliveryMethod: 'NATIONAL_COURIER',
      courierPartner: 'STARKEN',
      destinationType: 'DOMICILIO',
      carrierName: 'Starken',
      serviceTitle: 'Starken — Entrega en Domicilio (Urbano y Rural)',
      etaLabel: etaByZone[zone],
      priceClp: freeRegional ? 0 : starkenDomPrice,
      originalPriceClp: freeRegional ? starkenDomPrice : undefined,
      badge: zone !== 'RM' ? 'Alta cobertura rural' : undefined,
      source: 'tariff_matrix',
    },
    {
      id: 'starken-sucursal',
      deliveryMethod: 'NATIONAL_COURIER',
      courierPartner: 'STARKEN',
      destinationType: 'SUCURSAL',
      carrierName: 'Starken',
      serviceTitle: 'Retiro en Agencia / Sucursal Starken',
      etaLabel: etaByZone[zone],
      priceClp: freeRegional ? 0 : starkenAgencyPrice,
      originalPriceClp: freeRegional ? starkenAgencyPrice : undefined,
      source: 'tariff_matrix',
    },
  ];
}

export async function calculateShippingQuotes(
  req: ShippingQuoteRequest,
): Promise<ShippingQuoteResult> {
  const config = getAppConfig();
  const region = getRegionByCode(req.regionCode);
  const regionName = region?.name ?? 'Región Metropolitana de Santiago';
  const zone: ShippingZone = region?.zone ?? 'CENTRO';
  const weightKg = estimateOrderWeightKg(req.totalUnits);

  const geo = await geocodeChileAddress(req.streetAddress, req.comunaName, regionName);
  const distanceKm = geo
    ? haversineRoadKm(config.PHARMACY_ORIGIN_LAT, config.PHARMACY_ORIGIN_LNG, geo.lat, geo.lng)
    : null;

  const quotes: ShippingQuoteOption[] = [];

  // 1. Si es Región Metropolitana, ofrecer Despacho Express por Dirección Exacta (Uber Direct / Km) + Estándar RM
  if (zone === 'RM') {
    const fullDropoff = [req.streetAddress, req.comunaName, regionName, 'Chile']
      .filter(Boolean)
      .join(', ');

    const uberLive =
      req.streetAddress && req.streetAddress.trim().length >= 4
        ? await tryUberDirectLiveQuote(config.PHARMACY_ORIGIN_ADDRESS, fullDropoff)
        : null;

    if (uberLive) {
      quotes.push({
        id: 'express-uber-direct',
        deliveryMethod: 'LOCAL_DELIVERY',
        destinationType: 'DOMICILIO',
        carrierName: 'Uber Direct Express',
        serviceTitle: 'Última Milla Express (< 90 min a tu puerta)',
        etaLabel: `Llega hoy en ~${uberLive.durationMin} min`,
        priceClp: uberLive.feeClp,
        distanceKm: distanceKm ?? undefined,
        badge: 'Express Hoy',
        source: 'uber_direct_api',
      });
    } else if (distanceKm !== null && distanceKm <= 22) {
      // Cálculo real por distancia vial desde la farmacia hacia la calle ingresada
      const billableExtraKm = Math.max(0, distanceKm - 3);
      const expressFee = Math.round((2490 + billableExtraKm * 380) / 10) * 10;
      const estMin = Math.min(95, Math.max(35, Math.round(25 + distanceKm * 3.1)));
      quotes.push({
        id: 'express-last-mile-km',
        deliveryMethod: 'LOCAL_DELIVERY',
        destinationType: 'DOMICILIO',
        carrierName: 'Última Milla Express',
        serviceTitle: `Entrega Express Hoy (${distanceKm} km desde farmacia)`,
        etaLabel: `Hoy en ~${estMin} min`,
        priceClp: expressFee,
        distanceKm,
        badge: 'Por distancia exacta',
        source: 'geocoded_distance',
      });
    }

    const freeStandardRm = req.subtotalClp >= 30000;
    const isOutskirtRm = distanceKm !== null && distanceKm > 20;
    const standardRmBase = isOutskirtRm ? 4290 : 3490;
    quotes.push({
      id: 'rm-standard-delivery',
      deliveryMethod: 'LOCAL_DELIVERY',
      destinationType: 'DOMICILIO',
      carrierName: 'Despacho RM Farmacias Vertical',
      serviceTitle: 'Despacho Domicilio Región Metropolitana (24 hrs)',
      etaLabel: 'Entrega hábil siguiente',
      priceClp: freeStandardRm ? 0 : standardRmBase,
      originalPriceClp: freeStandardRm ? standardRmBase : undefined,
      distanceKm: distanceKm ?? undefined,
      badge: freeStandardRm ? 'Envío Gratis RM' : undefined,
      source: distanceKm !== null ? 'geocoded_distance' : 'tariff_matrix',
    });
  }

  // 2. Couriers Nacionales (Shipit Live API si hay token, o Matriz Dinámica Starken + Blue Express por comuna y peso)
  const shipitLive = await tryShipitLiveRates(req.comunaName, weightKg);
  if (shipitLive) {
    quotes.push(...shipitLive);
  } else {
    quotes.push(...buildCourierMatrixQuotes(zone, weightKg, req.subtotalClp));
  }

  return {
    weightKg,
    distanceKm,
    geocodedDisplay: geo?.display ?? null,
    quotes,
  };
}
