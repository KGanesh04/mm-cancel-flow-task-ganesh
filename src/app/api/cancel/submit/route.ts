import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';

const MOCK_USER_ID = '550e8400-e29b-41d4-a716-446655440001';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const schema = z.object({
  variant: z.enum(['A', 'B']),
  reason: z.string().min(1),
  accepted_downsell: z.boolean()
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }

    const { variant, reason, accepted_downsell } = parsed.data;

    // Insert into cancellations table
    const { error: insertErr } = await supabase.from('cancellations').insert({
      user_id: MOCK_USER_ID,
      downsell_variant: variant,
      reason,
      accepted_downsell
    });

    if (insertErr) {
      console.error('Insert error:', insertErr.message);
      return NextResponse.json({ error: insertErr.message }, { status: 500 });
    }

    // If the user rejected the offer, mark pending_cancellation
    if (!accepted_downsell) {
      const { error: updateErr } = await supabase
        .from('subscriptions')
        .update({ pending_cancellation: true })
        .eq('user_id', MOCK_USER_ID);

      if (updateErr) {
        console.error('Update error:', updateErr.message);
        return NextResponse.json({ error: updateErr.message }, { status: 500 });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    console.error('Crash:', e.message);
    return NextResponse.json({ error: e.message || 'Unknown crash' }, { status: 500 });
  }
}
