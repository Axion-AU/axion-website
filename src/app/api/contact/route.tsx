import { NextResponse } from 'next/server';
import { contactSchema, topics } from '@/lib/contact';

export async function POST(request: Request) {
  const payload: unknown = await request.json().catch(() => null);
  const result = contactSchema.safeParse(payload);
  if (!result.success) {
    return NextResponse.json({ error: 'Check the contact fields and try again.' }, { status: 400 });
  }

  const key = process.env.RESEND_API_KEY;
  const recipient = process.env.FORM_SUBMISSION_EMAIL;
  const sender = process.env.FORM_FROM_EMAIL || 'onboarding@resend.dev';
  if (!key || !recipient) {
    return NextResponse.json({ error: 'Contact delivery is currently unavailable.' }, { status: 503 });
  }

  const { name, email, message, topic } = result.data;
  const subject = topics.find(([value]) => value === topic)?.[1];
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        from: `Axion Ventures contact form <${sender}>`,
        to: [recipient],
        subject: `Axion Ventures enquiry · ${subject}`,
        text: `From: ${name}\nEmail: ${email}\n\n${message}`,
        reply_to: email,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (response.ok) return NextResponse.json({ sent: true });
    console.error('Contact delivery rejected by provider', response.status);
  } catch {
    console.error('Contact delivery request failed');
  }

  return NextResponse.json({ error: 'Contact delivery is currently unavailable.' }, { status: 502 });
}
