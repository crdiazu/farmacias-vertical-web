import crypto from 'node:crypto';
import { getAppConfig } from '@/lib/config/env';

const FLOW_HOSTS = {
  integration: 'https://sandbox.flow.cl/api',
  production: 'https://www.flow.cl/api',
} as const;

export interface FlowCreateRequest {
  commerceOrder: string;
  subject: string;
  amountClp: number;
  email: string;
  urlConfirmation: string;
  urlReturn: string;
}

export interface FlowCreateResponse {
  url: string;
  token: string;
  flowOrder: number;
}

export interface FlowStatusResponse {
  flowOrder: number;
  commerceOrder: string;
  requestDate: string;
  status: 1 | 2 | 3 | 4; // 1=Pendiente, 2=Pagada, 3=Rechazada, 4=Anulada
  subject: string;
  currency: string;
  amount: number;
  payer: string;
  paymentData?: {
    date?: string;
    media?: string;
    amount?: number;
  };
}

export function isFlowConfigured(): boolean {
  const config = getAppConfig();
  return Boolean(config.FLOW_API_KEY && config.FLOW_SECRET_KEY);
}

export function signFlowParams(params: Record<string, string>, secretKey: string): string {
  const sortedKeys = Object.keys(params).sort();
  const toSign = sortedKeys.map((k) => `${k}${params[k]}`).join('');
  return crypto.createHmac('sha256', secretKey).update(toSign).digest('hex');
}

function resolveFlowCredentials() {
  const config = getAppConfig();
  if (!config.FLOW_API_KEY || !config.FLOW_SECRET_KEY) {
    throw new Error('Faltan FLOW_API_KEY y FLOW_SECRET_KEY en variables de entorno.');
  }
  return {
    host: FLOW_HOSTS[config.PAYMENT_GATEWAY_ENV],
    apiKey: config.FLOW_API_KEY,
    secretKey: config.FLOW_SECRET_KEY,
  };
}

export async function createFlowPayment(input: FlowCreateRequest): Promise<FlowCreateResponse> {
  const creds = resolveFlowCredentials();
  const params: Record<string, string> = {
    apiKey: creds.apiKey,
    commerceOrder: input.commerceOrder,
    subject: input.subject.slice(0, 120),
    currency: 'CLP',
    amount: String(Math.round(input.amountClp)),
    email: input.email,
    urlConfirmation: input.urlConfirmation,
    urlReturn: input.urlReturn,
  };
  params.s = signFlowParams(params, creds.secretKey);

  const body = new URLSearchParams(params);
  const response = await fetch(`${creds.host}/payment/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
    cache: 'no-store',
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Error al iniciar pago en Flow.cl (HTTP ${response.status}): ${errText}`);
  }

  return (await response.json()) as FlowCreateResponse;
}

export async function getFlowPaymentStatus(token: string): Promise<FlowStatusResponse> {
  const creds = resolveFlowCredentials();
  const params: Record<string, string> = {
    apiKey: creds.apiKey,
    token,
  };
  params.s = signFlowParams(params, creds.secretKey);

  const qs = new URLSearchParams(params).toString();
  const response = await fetch(`${creds.host}/payment/getStatus?${qs}`, {
    method: 'GET',
    cache: 'no-store',
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Error al consultar estado en Flow.cl (HTTP ${response.status}): ${errText}`);
  }

  return (await response.json()) as FlowStatusResponse;
}
