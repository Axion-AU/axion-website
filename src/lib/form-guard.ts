const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Rule = { min: number; max: number };

export type Guarded =
  | { ok: true; values: Record<string, string> }
  | { ok: false; error: string };

/**
 * Server-side validation for the public form routes. The browser validates too,
 * but these endpoints are public: an empty or malformed POST used to send an
 * email full of "undefined", which is noise in the inbox and a small free
 * remote-reply channel for anyone who finds the URL.
 */
export function readFormFields(body: unknown, spec: Record<string, Rule>): Guarded {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Malformed request body." };
  }
  const values: Record<string, string> = {};
  for (const [key, rule] of Object.entries(spec)) {
    const raw = (body as Record<string, unknown>)[key];
    if (typeof raw !== "string") return { ok: false, error: `${key} is required.` };
    const value = raw.trim();
    if (value.length < rule.min) return { ok: false, error: `${key} is too short.` };
    if (value.length > rule.max) return { ok: false, error: `${key} is too long.` };
    values[key] = value;
  }
  if ("email" in values && !EMAIL.test(values.email)) {
    return { ok: false, error: "That email address does not look valid." };
  }
  return { ok: true, values };
}
