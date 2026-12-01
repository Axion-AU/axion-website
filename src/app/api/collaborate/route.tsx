import { POST as sendContact } from '../contact/route';

// Older clients can continue using the collaboration payload.
export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  const message = [payload?.expertise, payload?.message]
    .filter((part): part is string => typeof part === 'string' && Boolean(part.trim()))
    .join('\n\n');

  return sendContact(new Request(request.url, {
    method: 'POST',
    body: JSON.stringify({
      name: payload?.name,
      email: payload?.email,
      topic: 'partnership',
      message,
    }),
  }));
}
