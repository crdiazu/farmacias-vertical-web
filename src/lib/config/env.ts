import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().optional(),
  NEXT_PUBLIC_SITE_NAME: z.string().default('Farmacias Vertical'),
  NEXT_PUBLIC_SITE_URL: z.string().default('http://localhost:3000'),
  STORE_REGULATORY_MODE: z.enum(['PRE_ISP', 'FULL_ISP']).default('PRE_ISP'),
  CATALOG_PROVIDER: z.enum(['prisma', 'seed', 'shopify', 'sheets']).default('prisma'),
  GOOGLE_SHEETS_CSV_URL: z.string().optional(),
  NEXT_PUBLIC_WHATSAPP_NUMBER: z.string().default('56948078623'),
  NEXT_PUBLIC_CHAT_PROVIDER: z.enum(['none', 'crisp', 'tawk', 'custom']).default('none'),
  NEXT_PUBLIC_GTM_ID: z.string().optional(),
  PAYMENT_GATEWAY_ENV: z.enum(['integration', 'production']).default('integration'),
  TBK_COMMERCE_CODE: z.string().optional(),
  TBK_API_KEY_SECRET: z.string().optional(),
  FLOW_API_KEY: z.string().optional(),
  FLOW_SECRET_KEY: z.string().optional(),
  PHARMACY_ORIGIN_ADDRESS: z
    .string()
    .default('Río Claro 1450, Local 5, Peñalolén, Región Metropolitana, Chile'),
  PHARMACY_ORIGIN_LAT: z.coerce.number().default(-33.4725),
  PHARMACY_ORIGIN_LNG: z.coerce.number().default(-70.5332),
  UBER_DIRECT_CLIENT_ID: z.string().optional(),
  UBER_DIRECT_CLIENT_SECRET: z.string().optional(),
  UBER_DIRECT_CUSTOMER_ID: z.string().optional(),
  SHIPIT_EMAIL: z.string().optional(),
  SHIPIT_API_TOKEN: z.string().optional(),
});

export type RegulatoryMode = 'PRE_ISP' | 'FULL_ISP';
export type CatalogProvider = 'prisma' | 'seed' | 'shopify' | 'sheets';
export type PaymentGatewayEnv = 'integration' | 'production';

function resolveSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL;
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  if (process.env.NODE_ENV === 'production') {
    return 'https://farmacias-vertical-web.vercel.app';
  }
  return 'http://localhost:3000';
}

export function getAppConfig() {
  const siteUrl = resolveSiteUrl();
  const parsed = envSchema.safeParse({
    DATABASE_URL: process.env.DATABASE_URL,
    NEXT_PUBLIC_SITE_NAME: process.env.NEXT_PUBLIC_SITE_NAME || 'Farmacias Vertical',
    NEXT_PUBLIC_SITE_URL: siteUrl,
    STORE_REGULATORY_MODE: process.env.STORE_REGULATORY_MODE || 'PRE_ISP',
    CATALOG_PROVIDER: process.env.CATALOG_PROVIDER || 'prisma',
    GOOGLE_SHEETS_CSV_URL: process.env.GOOGLE_SHEETS_CSV_URL,
    NEXT_PUBLIC_WHATSAPP_NUMBER:
      process.env.NEXT_PUBLIC_WHATSAPP_NUMBER &&
      process.env.NEXT_PUBLIC_WHATSAPP_NUMBER !== '56900000000'
        ? process.env.NEXT_PUBLIC_WHATSAPP_NUMBER
        : '56948078623',
    NEXT_PUBLIC_CHAT_PROVIDER: process.env.NEXT_PUBLIC_CHAT_PROVIDER || 'none',
    NEXT_PUBLIC_GTM_ID: process.env.NEXT_PUBLIC_GTM_ID,
    PAYMENT_GATEWAY_ENV: process.env.PAYMENT_GATEWAY_ENV || 'integration',
    TBK_COMMERCE_CODE: process.env.TBK_COMMERCE_CODE,
    TBK_API_KEY_SECRET: process.env.TBK_API_KEY_SECRET,
    FLOW_API_KEY: process.env.FLOW_API_KEY,
    FLOW_SECRET_KEY: process.env.FLOW_SECRET_KEY,
    PHARMACY_ORIGIN_ADDRESS:
      process.env.PHARMACY_ORIGIN_ADDRESS ||
      'Río Claro 1450, Local 5, Peñalolén, Región Metropolitana, Chile',
    PHARMACY_ORIGIN_LAT: process.env.PHARMACY_ORIGIN_LAT || -33.4725,
    PHARMACY_ORIGIN_LNG: process.env.PHARMACY_ORIGIN_LNG || -70.5332,
    UBER_DIRECT_CLIENT_ID: process.env.UBER_DIRECT_CLIENT_ID,
    UBER_DIRECT_CLIENT_SECRET: process.env.UBER_DIRECT_CLIENT_SECRET,
    UBER_DIRECT_CUSTOMER_ID: process.env.UBER_DIRECT_CUSTOMER_ID,
    SHIPIT_EMAIL: process.env.SHIPIT_EMAIL,
    SHIPIT_API_TOKEN: process.env.SHIPIT_API_TOKEN,
  });

  if (!parsed.success) {
    return {
      DATABASE_URL: undefined,
      NEXT_PUBLIC_SITE_NAME: 'Farmacias Vertical',
      NEXT_PUBLIC_SITE_URL: siteUrl,
      STORE_REGULATORY_MODE: 'PRE_ISP' as RegulatoryMode,
      CATALOG_PROVIDER: 'seed' as CatalogProvider,
      GOOGLE_SHEETS_CSV_URL: undefined,
      NEXT_PUBLIC_WHATSAPP_NUMBER: '56948078623',
      NEXT_PUBLIC_CHAT_PROVIDER: 'none' as const,
      NEXT_PUBLIC_GTM_ID: undefined,
      PAYMENT_GATEWAY_ENV: 'integration' as PaymentGatewayEnv,
      TBK_COMMERCE_CODE: undefined,
      TBK_API_KEY_SECRET: undefined,
      FLOW_API_KEY: undefined,
      FLOW_SECRET_KEY: undefined,
      PHARMACY_ORIGIN_ADDRESS: 'Río Claro 1450, Local 5, Peñalolén, Región Metropolitana, Chile',
      PHARMACY_ORIGIN_LAT: -33.4725,
      PHARMACY_ORIGIN_LNG: -70.5332,
      UBER_DIRECT_CLIENT_ID: undefined,
      UBER_DIRECT_CLIENT_SECRET: undefined,
      UBER_DIRECT_CUSTOMER_ID: undefined,
      SHIPIT_EMAIL: undefined,
      SHIPIT_API_TOKEN: undefined,
    };
  }

  return parsed.data;
}
