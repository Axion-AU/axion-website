export const EOI_ENGAGEMENT_OPTIONS = [
  ['full-time', 'Full-time employment'],
  ['part-time', 'Part-time employment'],
  ['casual', 'Casual employment'],
  ['contractor', 'Independent contracting'],
  ['student-placement', 'Formal student placement'],
  ['venture-partnership', 'Venture partnership'],
  ['open-source-community', 'Open-source community contribution'],
] as const;

export type EoiEngagementKey = (typeof EOI_ENGAGEMENT_OPTIONS)[number][0];

export const EOI_EXPERTISE_OPTIONS = [
  ['backend-apis', 'Software engineering (backend and APIs)'],
  ['frontend-accessibility', 'Frontend and accessibility'],
  ['ai-assurance', 'AI assurance and code verification'],
  ['ci-tooling', 'Continuous integration and developer tooling'],
  ['product-design', 'Product design and user research'],
  ['technical-writing', 'Technical writing and documentation'],
  ['venture-domain', 'Venture building and domain expertise'],
  ['other', 'Other specialty'],
] as const;

export type EoiExpertiseKey = (typeof EOI_EXPERTISE_OPTIONS)[number][0];

const ALLOWED_ENGAGEMENT = new Set<string>(EOI_ENGAGEMENT_OPTIONS.map(([k]) => k));
const ALLOWED_EXPERTISE = new Set<string>(EOI_EXPERTISE_OPTIONS.map(([k]) => k));

export const EOI_MAX = {
  name: 100,
  email: 254,
  location: 120,
  timezone: 60,
  otherExpertise: 120,
  profileUrl: 300,
  introduction: 3000,
} as const;

export type ValidatedCareersEoi = {
  name: string;
  email: string;
  location: string;
  timezone: string;
  expertise: EoiExpertiseKey[];
  otherExpertise: string;
  engagementType: EoiEngagementKey;
  profileUrl: string;
  introduction: string;
  retentionConsent: true;
};

export type EoiValidationResult =
  | { ok: true; honeypot: boolean; data: ValidatedCareersEoi }
  | { ok: false; honeypot: false; errors: Record<string, string> };

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function parseExpertise(raw: unknown): EoiExpertiseKey[] {
  let items: string[] = [];
  if (Array.isArray(raw)) {
    items = raw.filter((v): v is string => typeof v === 'string').map((v) => v.trim());
  } else if (typeof raw === 'string') {
    items = raw
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return [...new Set(items.filter((item): item is EoiExpertiseKey => ALLOWED_EXPERTISE.has(item)))];
}

function isConfirmedConsent(raw: unknown): boolean {
  if (raw === true) return true;
  if (typeof raw === 'string') {
    const normalized = raw.trim().toLowerCase();
    return normalized === 'true' || normalized === 'on' || normalized === 'yes' || normalized === '1';
  }
  return false;
}

export function isValidProfileUrl(value: string): boolean {
  if (!value) return true;
  if (value.length > EOI_MAX.profileUrl) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getEngagementLabel(key: string): string {
  return EOI_ENGAGEMENT_OPTIONS.find(([k]) => k === key)?.[1] ?? key;
}

export function getExpertiseLabels(keys: readonly EoiExpertiseKey[]): string[] {
  return keys.map((key) => EOI_EXPERTISE_OPTIONS.find(([k]) => k === key)?.[1] ?? key);
}

export function validateCareersEoi(payload: Record<string, unknown>): EoiValidationResult {
  const honeypot = asString(payload.website);
  if (honeypot) {
    return {
      ok: true,
      honeypot: true,
      data: {
        name: '',
        email: '',
        location: '',
        timezone: '',
        expertise: [],
        otherExpertise: '',
        engagementType: 'full-time',
        profileUrl: '',
        introduction: '',
        retentionConsent: true,
      },
    };
  }

  const name = asString(payload.name).slice(0, EOI_MAX.name);
  const email = asString(payload.email).toLowerCase().slice(0, EOI_MAX.email);
  const location = asString(payload.location).slice(0, EOI_MAX.location);
  const timezone = asString(payload.timezone).slice(0, EOI_MAX.timezone);
  const expertise = parseExpertise(payload.expertise);
  const otherExpertise = asString(payload.otherExpertise).slice(0, EOI_MAX.otherExpertise);
  const engagementTypeRaw = asString(payload.engagementType);
  const profileUrl = asString(payload.profileUrl).slice(0, EOI_MAX.profileUrl);
  const introduction = asString(payload.introduction).slice(0, EOI_MAX.introduction);
  const retentionConsent = isConfirmedConsent(payload.retentionConsent);

  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = 'Enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address.';
  if (location.length < 2) errors.location = 'Enter your city and country.';
  if (timezone.length < 2) errors.timezone = 'Enter your timezone (for example AEST or UTC+10).';
  if (expertise.length === 0) errors.expertise = 'Select at least one area of expertise.';
  if (expertise.includes('other') && otherExpertise.length < 2) {
    errors.otherExpertise = 'Specify your other area of expertise.';
  }
  if (!ALLOWED_ENGAGEMENT.has(engagementTypeRaw)) {
    errors.engagementType = 'Choose a preferred engagement type.';
  }
  if (profileUrl && !isValidProfileUrl(profileUrl)) {
    errors.profileUrl = 'Enter a full URL starting with https:// or http://.';
  }
  if (introduction.length < 20) {
    errors.introduction = 'Write a short introduction of at least 20 characters.';
  }
  if (!retentionConsent) {
    errors.retentionConsent =
      'Confirm consent so we can retain your details for future opportunities.';
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, honeypot: false, errors };
  }

  return {
    ok: true,
    honeypot: false,
    data: {
      name,
      email,
      location,
      timezone,
      expertise,
      otherExpertise,
      engagementType: engagementTypeRaw as EoiEngagementKey,
      profileUrl,
      introduction,
      retentionConsent: true,
    },
  };
}

function cleanLine(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

export function formatCareersEoiEmail(
  data: ValidatedCareersEoi,
  submittedAtIso: string,
): { subject: string; text: string; replyTo: string } {
  const safeName = cleanLine(data.name);
  const safeEmail = cleanLine(data.email);
  const safeLocation = cleanLine(data.location);
  const safeTimezone = cleanLine(data.timezone);
  const engagementLabel = getEngagementLabel(data.engagementType);
  const expertiseList = getExpertiseLabels(data.expertise).join(', ');
  const safeOther = cleanLine(data.otherExpertise);
  const safeProfile = cleanLine(data.profileUrl) || 'Not provided';

  const text = [
    'New Careers Expression of Interest from axionventures.com.au',
    '',
    `Name: ${safeName}`,
    `Email: ${safeEmail}`,
    `Location: ${safeLocation}`,
    `Timezone: ${safeTimezone}`,
    `Preferred engagement type: ${engagementLabel}`,
    `Areas of expertise: ${expertiseList}${safeOther ? ` (Other: ${safeOther})` : ''}`,
    `GitHub, LinkedIn or portfolio: ${safeProfile}`,
    `Retention consent: Confirmed (${submittedAtIso})`,
    '',
    'Introduction:',
    data.introduction,
  ].join('\n');

  return {
    subject: `Axion Careers EOI · ${engagementLabel} · ${safeName}`,
    text,
    replyTo: safeEmail,
  };
}
