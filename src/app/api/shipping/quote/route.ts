import { NextResponse } from 'next/server';
import { z } from 'zod';
import { calculateShippingQuotes } from '@/lib/shipping/quote-engine';

const quoteSchema = z.object({
  regionCode: z.string().trim().min(1),
  comunaName: z.string().trim().min(2),
  streetAddress: z.string().trim().optional(),
  subtotalClp: z.number().int().nonnegative(),
  totalUnits: z.number().int().min(1).default(1),
});

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = quoteSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: 'Selecciona región y comuna para cotizar el despacho.' },
        { status: 400 },
      );
    }

    const result = await calculateShippingQuotes(parsed.data);
    return NextResponse.json({
      ok: true,
      ...result,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'No fue posible calcular la tarifa de despacho en este momento.' },
      { status: 500 },
    );
  }
}
