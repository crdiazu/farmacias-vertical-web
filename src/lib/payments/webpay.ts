import { getAppConfig } from '@/lib/config/env';

/**
 * Credenciales públicas oficiales de Transbank Developers para Webpay Plus REST v1.2 (Integración).
 * En producción (`PAYMENT_GATEWAY_ENV=production`), se exigen `TBK_COMMERCE_CODE` y `TBK_API_KEY_SECRET`.
 */
export const WEBPAY_INTEGRATION_COMMERCE_CODE = '597055555532';
export const WEBPAY_INTEGRATION_API_KEY_SECRET =
  '579B532A7440BB0C9079DED94D31EA1615BACEB56610332264630D42D0A36B1C';

const WEBPAY_HOSTS = {
  integration: 'https://webpay3gint.transbank.cl',
  production: 'https://webpay3g.transbank.cl',
} as const;

export interface WebpayCreateRequest {
  buyOrder: string;
  sessionId: string;
  amountClp: number;
  returnUrl: string;
}

export interface WebpayCreateResponse {
  token: string;
  url: string;
}

export interface WebpayCommitResponse {
  vci?: string;
  amount: number;
  status:
    | 'INITIALIZED'
    | 'AUTHORIZED'
    | 'REVERSED'
    | 'FAILED'
    | 'NULLIFIED'
    | 'PARTIALLY_NULLIFIED'
    | 'CAPTURED';
  buy_order: string;
  session_id: string;
  card_detail?: {
    card_number: string;
  };
  accounting_date?: string;
  transaction_date?: string;
  authorization_code?: string;
  payment_type_code?: string;
  response_code: number;
  installments_amount?: number;
  installments_number?: number;
}

export function resolveWebpayCredentials() {
  const config = getAppConfig();
  const env = config.PAYMENT_GATEWAY_ENV;
  const host = WEBPAY_HOSTS[env];

  if (env === 'production') {
    if (!config.TBK_COMMERCE_CODE || !config.TBK_API_KEY_SECRET) {
      throw new Error(
        'Faltan TBK_COMMERCE_CODE y TBK_API_KEY_SECRET para operar Webpay Plus en producción.',
      );
    }
    return {
      env,
      host,
      commerceCode: config.TBK_COMMERCE_CODE,
      apiKeySecret: config.TBK_API_KEY_SECRET,
    };
  }

  return {
    env: 'integration' as const,
    host,
    commerceCode: config.TBK_COMMERCE_CODE || WEBPAY_INTEGRATION_COMMERCE_CODE,
    apiKeySecret: config.TBK_API_KEY_SECRET || WEBPAY_INTEGRATION_API_KEY_SECRET,
  };
}

export function sanitizeWebpayBuyOrder(orderNumber: string): string {
  // Transbank exige máx. 26 caracteres alfanuméricos, guión o guión bajo
  return orderNumber.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 26);
}

export async function createWebpayTransaction(
  input: WebpayCreateRequest,
): Promise<WebpayCreateResponse> {
  const creds = resolveWebpayCredentials();
  const endpoint = `${creds.host}/rswebpaytransaction/api/webpay/v1.2/transactions`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Tbk-Api-Key-Id': creds.commerceCode,
      'Tbk-Api-Key-Secret': creds.apiKeySecret,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      buy_order: sanitizeWebpayBuyOrder(input.buyOrder),
      session_id: input.sessionId.slice(0, 61),
      amount: Math.round(input.amountClp),
      return_url: input.returnUrl,
    }),
    cache: 'no-store',
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Error al iniciar transacción Webpay Plus (HTTP ${response.status}): ${errText}`);
  }

  const data = (await response.json()) as WebpayCreateResponse;
  if (!data.token || !data.url) {
    throw new Error('Respuesta incompleta desde Transbank Webpay Plus.');
  }
  return data;
}

export async function commitWebpayTransaction(tokenWs: string): Promise<WebpayCommitResponse> {
  const creds = resolveWebpayCredentials();
  const endpoint = `${creds.host}/rswebpaytransaction/api/webpay/v1.2/transactions/${encodeURIComponent(
    tokenWs,
  )}`;

  const response = await fetch(endpoint, {
    method: 'PUT',
    headers: {
      'Tbk-Api-Key-Id': creds.commerceCode,
      'Tbk-Api-Key-Secret': creds.apiKeySecret,
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(
      `Error al confirmar transacción Webpay Plus (HTTP ${response.status}): ${errText}`,
    );
  }

  return (await response.json()) as WebpayCommitResponse;
}

export function formatWebpayPaymentType(code?: string): string {
  switch (code) {
    case 'VD':
      return 'Redcompra Débito';
    case 'VP':
      return 'Tarjeta Prepago';
    case 'VN':
      return 'Crédito Venta Normal';
    case 'VC':
      return 'Crédito en Cuotas';
    case 'SI':
      return '3 Cuotas Sin Interés';
    case 'S2':
      return '2 Cuotas Sin Interés';
    case 'NC':
      return 'Cuotas Sin Interés';
    default:
      return 'Webpay Plus';
  }
}
