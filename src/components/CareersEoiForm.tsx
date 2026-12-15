import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  EOI_ENGAGEMENT_OPTIONS,
  EOI_EXPERTISE_OPTIONS,
  isValidProfileUrl,
  type EoiEngagementKey,
  type EoiExpertiseKey,
} from '@/lib/careers-eoi';

type Fields = {
  name: string;
  email: string;
  location: string;
  timezone: string;
  expertise: EoiExpertiseKey[];
  otherExpertise: string;
  engagementType: EoiEngagementKey;
  profileUrl: string;
  introduction: string;
  retentionConsent: boolean;
};

type FieldErrors = Partial<Record<keyof Fields, string>>;

const initialFields: Fields = {
  name: '',
  email: '',
  location: '',
  timezone: '',
  expertise: [],
  otherExpertise: '',
  engagementType: 'contractor',
  profileUrl: '',
  introduction: '',
  retentionConsent: false,
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ArrowRightSvg() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
      <path
        d="M2.5 8H13.5M13.5 8L9 3.5M13.5 8L9 12.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  );
}

export default function CareersEoiForm() {
  const [fields, setFields] = useState<Fields>(initialFields);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('submitted') === '1') {
      setStatus('success');
    }
    const engagementParam = params.get('engagement');
    if (
      engagementParam &&
      EOI_ENGAGEMENT_OPTIONS.some(([key]) => key === engagementParam)
    ) {
      setFields((current) => ({
        ...current,
        engagementType: engagementParam as EoiEngagementKey,
      }));
    }
  }, []);

  function clearError(key: keyof Fields) {
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
    if (formError) setFormError('');
  }

  function update<K extends keyof Fields>(key: K, value: Fields[K]) {
    setFields((current) => ({ ...current, [key]: value }));
    clearError(key);
  }

  function toggleExpertise(key: EoiExpertiseKey) {
    setFields((current) => {
      const exists = current.expertise.includes(key);
      const next = exists
        ? current.expertise.filter((item) => item !== key)
        : [...current.expertise, key];
      return { ...current, expertise: next };
    });
    clearError('expertise');
    if (key === 'other') clearError('otherExpertise');
  }

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    if (fields.name.trim().length < 2) next.name = 'Enter your name.';
    if (!emailPattern.test(fields.email.trim())) next.email = 'Enter a valid email address.';
    if (fields.location.trim().length < 2) next.location = 'Enter your city and country.';
    if (fields.timezone.trim().length < 2) {
      next.timezone = 'Enter your timezone (for example AEST or UTC+10).';
    }
    if (fields.expertise.length === 0) {
      next.expertise = 'Select at least one area of expertise.';
    }
    if (fields.expertise.includes('other') && fields.otherExpertise.trim().length < 2) {
      next.otherExpertise = 'Specify your other area of expertise.';
    }
    if (fields.profileUrl.trim() && !isValidProfileUrl(fields.profileUrl.trim())) {
      next.profileUrl = 'Enter a full URL starting with https:// or http://.';
    }
    if (fields.introduction.trim().length < 20) {
      next.introduction = 'Write a short introduction of at least 20 characters.';
    }
    if (!fields.retentionConsent) {
      next.retentionConsent =
        'Confirm consent so we can retain your details for future opportunities.';
    }
    return next;
  }

  async function onSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFormError('Please check the highlighted fields.');
      const first = Object.keys(nextErrors)[0] as keyof Fields;
      const targetId =
        first === 'expertise'
          ? 'eoi-expertise-backend-apis'
          : `eoi-${first}`;
      document.getElementById(targetId)?.focus();
      return;
    }

    setStatus('submitting');
    setFormError('');

    try {
      const response = await fetch('/api/careers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...fields,
          website: '',
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        message?: string;
        errors?: FieldErrors;
      } | null;

      if (!response.ok) {
        if (data?.errors) setErrors(data.errors);
        setFormError(
          data?.message ??
            'Your expression of interest could not be sent right now. Please try again, or email hello@axionventures.com.au.',
        );
        setStatus('error');
        return;
      }

      setStatus('success');
      setFields(initialFields);
      setErrors({});
    } catch {
      setFormError(
        'Your expression of interest could not be sent right now. Please try again, or email hello@axionventures.com.au.',
      );
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <div
        className="rounded-[4px] border border-obsidian bg-chalk p-7"
        role="status"
        aria-live="polite"
      >
        <p className="label-mono text-orange-ink">Expression of interest received</p>
        <h3 className="mt-4 text-2xl font-bold tracking-[-0.02em] text-obsidian">
          Thank you for writing to us.
        </h3>
        <p className="mt-4 max-w-lg text-sm leading-relaxed text-ink-mid">
          We review expressions of interest directly in our Melbourne inbox and retain them only
          under the consent you provided. To update or delete your record at any time, email{' '}
          <a
            href="mailto:hello@axionventures.com.au"
            className="text-obsidian underline decoration-cobalt underline-offset-4"
          >
            hello@axionventures.com.au
          </a>
          .
        </p>
        <button
          type="button"
          onClick={() => setStatus('idle')}
          className="mt-6 font-mono text-[11px] font-semibold tracking-[0.02em] text-cobalt underline underline-offset-4"
        >
          Submit another expression of interest
        </button>
      </div>
    );
  }

  return (
    <form
      action="/api/careers"
      method="post"
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-6"
    >
      <div>
        <h3 className="text-xl font-bold tracking-[-0.02em] text-obsidian">
          Send an expression of interest
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
          Share only the details needed for us to understand your background and contact you if
          suitable paid or collaborative work opens.
        </p>
      </div>

      {formError && (
        <p
          className="flex items-start gap-2.5 rounded-[4px] border border-orange-ink bg-orange-wash px-4 py-3 text-sm font-medium text-obsidian"
          role="alert"
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            className="mt-0.5 h-4 w-4 shrink-0 text-orange-ink"
            aria-hidden="true"
          >
            <path
              d="M8 2L14.5 13.5H1.5L8 2Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="miter"
            />
            <path
              d="M8 6.2V9.4M8 11.4V11.6"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="square"
            />
          </svg>
          <span>{formError}</span>
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="eoi-name" className="label-mono block text-ink-soft">
            Name <span className="text-orange-ink">*</span>
          </label>
          <Input
            id="eoi-name"
            name="name"
            required
            autoComplete="name"
            value={fields.name}
            onChange={(event) => update('name', event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'eoi-name-error' : undefined}
            className="mt-2"
          />
          {errors.name && (
            <p id="eoi-name-error" className="mt-2 text-xs font-medium text-orange-ink">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="eoi-email" className="label-mono block text-ink-soft">
            Email <span className="text-orange-ink">*</span>
          </label>
          <Input
            id="eoi-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={fields.email}
            onChange={(event) => update('email', event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'eoi-email-error' : undefined}
            className="mt-2"
          />
          {errors.email && (
            <p id="eoi-email-error" className="mt-2 text-xs font-medium text-orange-ink">
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="eoi-location" className="label-mono block text-ink-soft">
            Location <span className="text-orange-ink">*</span>
          </label>
          <Input
            id="eoi-location"
            name="location"
            required
            placeholder="Melbourne, Australia"
            value={fields.location}
            onChange={(event) => update('location', event.target.value)}
            aria-invalid={Boolean(errors.location)}
            aria-describedby={errors.location ? 'eoi-location-error' : undefined}
            className="mt-2"
          />
          {errors.location && (
            <p id="eoi-location-error" className="mt-2 text-xs font-medium text-orange-ink">
              {errors.location}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="eoi-timezone" className="label-mono block text-ink-soft">
            Timezone <span className="text-orange-ink">*</span>
          </label>
          <Input
            id="eoi-timezone"
            name="timezone"
            required
            placeholder="AEST (UTC+10)"
            value={fields.timezone}
            onChange={(event) => update('timezone', event.target.value)}
            aria-invalid={Boolean(errors.timezone)}
            aria-describedby={errors.timezone ? 'eoi-timezone-error' : undefined}
            className="mt-2"
          />
          {errors.timezone && (
            <p id="eoi-timezone-error" className="mt-2 text-xs font-medium text-orange-ink">
              {errors.timezone}
            </p>
          )}
        </div>
      </div>

      <fieldset aria-describedby={errors.expertise ? 'eoi-expertise-error' : undefined}>
        <legend className="label-mono block text-ink-soft">
          Areas of expertise <span className="text-orange-ink">*</span>
        </legend>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {EOI_EXPERTISE_OPTIONS.map(([key, label]) => {
            const checked = fields.expertise.includes(key);
            return (
              <label
                key={key}
                htmlFor={`eoi-expertise-${key}`}
                className="flex min-h-11 cursor-pointer items-start gap-3 rounded-[4px] border border-rule bg-chalk px-3.5 py-2.5 text-sm text-obsidian transition-colors hover:border-obsidian"
              >
                <input
                  id={`eoi-expertise-${key}`}
                  type="checkbox"
                  name="expertise"
                  value={key}
                  checked={checked}
                  onChange={() => toggleExpertise(key)}
                  className="mt-1 h-4 w-4 shrink-0 accent-[#1a4bff]"
                />
                <span className="leading-snug">{label}</span>
              </label>
            );
          })}
        </div>
        {errors.expertise && (
          <p id="eoi-expertise-error" className="mt-2 text-xs font-medium text-orange-ink">
            {errors.expertise}
          </p>
        )}
      </fieldset>

      {fields.expertise.includes('other') && (
        <div>
          <label htmlFor="eoi-otherExpertise" className="label-mono block text-ink-soft">
            Other area of expertise <span className="text-orange-ink">*</span>
          </label>
          <Input
            id="eoi-otherExpertise"
            name="otherExpertise"
            value={fields.otherExpertise}
            onChange={(event) => update('otherExpertise', event.target.value)}
            aria-invalid={Boolean(errors.otherExpertise)}
            aria-describedby={errors.otherExpertise ? 'eoi-other-error' : undefined}
            placeholder="Describe your specialty briefly"
            className="mt-2"
          />
          {errors.otherExpertise && (
            <p id="eoi-other-error" className="mt-2 text-xs font-medium text-orange-ink">
              {errors.otherExpertise}
            </p>
          )}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="eoi-engagementType" className="label-mono block text-ink-soft">
            Preferred engagement type <span className="text-orange-ink">*</span>
          </label>
          <select
            id="eoi-engagementType"
            name="engagementType"
            value={fields.engagementType}
            onChange={(event) => {
              const value = event.target.value;
              if (EOI_ENGAGEMENT_OPTIONS.some(([key]) => key === value)) {
                update('engagementType', value as EoiEngagementKey);
              }
            }}
            className="mt-2 flex h-12 w-full rounded-[4px] border border-rule-strong bg-chalk-raised px-3.5 py-2.5 text-base text-obsidian transition-colors focus-visible:border-cobalt focus-visible:outline-none"
          >
            {EOI_ENGAGEMENT_OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="eoi-profileUrl" className="label-mono block text-ink-soft">
            GitHub, LinkedIn or portfolio <span className="text-ink-faint">(optional)</span>
          </label>
          <Input
            id="eoi-profileUrl"
            name="profileUrl"
            type="url"
            placeholder="https://github.com/your-handle"
            value={fields.profileUrl}
            onChange={(event) => update('profileUrl', event.target.value)}
            aria-invalid={Boolean(errors.profileUrl)}
            aria-describedby={errors.profileUrl ? 'eoi-profile-error' : undefined}
            className="mt-2"
          />
          {errors.profileUrl && (
            <p id="eoi-profile-error" className="mt-2 text-xs font-medium text-orange-ink">
              {errors.profileUrl}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="eoi-introduction" className="label-mono block text-ink-soft">
          Short introduction <span className="text-orange-ink">*</span>
        </label>
        <Textarea
          id="eoi-introduction"
          name="introduction"
          required
          value={fields.introduction}
          onChange={(event) => update('introduction', event.target.value)}
          aria-invalid={Boolean(errors.introduction)}
          aria-describedby={errors.introduction ? 'eoi-intro-error' : 'eoi-intro-hint'}
          placeholder="Tell us about systems you have built or maintained, what kind of work interests you, and your general availability."
          className="mt-2"
        />
        {errors.introduction ? (
          <p id="eoi-intro-error" className="mt-2 text-xs font-medium text-orange-ink">
            {errors.introduction}
          </p>
        ) : (
          <p id="eoi-intro-hint" className="mt-2 text-xs text-ink-soft">
            Keep this concise. Please omit sensitive personal identifiers, tax file numbers or
            confidential client records.
          </p>
        )}
      </div>

      <div className="rounded-[4px] border border-rule bg-chalk p-4">
        <p className="label-mono text-ink-soft">Privacy and retention consent</p>
        <p className="mt-2 text-xs leading-relaxed text-ink-mid">
          We collect only the details above so we can review your expression of interest and reach
          out if suitable work opens. Submissions are delivered through Cloudflare infrastructure
          and Resend to our Melbourne inbox, and are never sold or shared with external recruiters.
          You can request access or deletion at any time via{' '}
          <a href="mailto:hello@axionventures.com.au" className="underline decoration-cobalt">
            hello@axionventures.com.au
          </a>
          . See our{' '}
          <a href="/policies/privacy" className="underline decoration-cobalt">
            privacy policy
          </a>
          .
        </p>

        <label
          htmlFor="eoi-retentionConsent"
          className="mt-4 flex min-h-11 cursor-pointer items-start gap-3 text-sm text-obsidian"
        >
          <input
            id="eoi-retentionConsent"
            name="retentionConsent"
            type="checkbox"
            value="true"
            required
            checked={fields.retentionConsent}
            onChange={(event) => update('retentionConsent', event.target.checked)}
            aria-invalid={Boolean(errors.retentionConsent)}
            aria-describedby={errors.retentionConsent ? 'eoi-consent-error' : undefined}
            className="mt-1 h-4 w-4 shrink-0 accent-[#1a4bff]"
          />
          <span className="leading-relaxed">
            I consent to Axion Ventures retaining my expression of interest details to contact me
            about future roles, contracting or collaborations.{' '}
            <span className="text-orange-ink">*</span>
          </span>
        </label>
        {errors.retentionConsent && (
          <p id="eoi-consent-error" className="mt-2 text-xs font-medium text-orange-ink">
            {errors.retentionConsent}
          </p>
        )}
      </div>

      <div className="hidden" aria-hidden="true">
        <label htmlFor="eoi-website">Website</label>
        <input id="eoi-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-4 border-t border-rule pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xs text-xs leading-relaxed text-ink-soft">
          No active salaried roles are open right now. We reply directly if a relevant project or
          role opens.
        </p>
        <Button type="submit" disabled={status === 'submitting'} className="sm:min-w-52">
          <span>{status === 'submitting' ? 'Sending...' : 'Send expression of interest'}</span>
          <ArrowRightSvg />
        </Button>
      </div>

      <noscript>
        <p className="text-sm text-ink-mid">
          This form works without JavaScript. If you prefer email, send the same details to{' '}
          <a href="mailto:hello@axionventures.com.au" className="underline decoration-cobalt">
            hello@axionventures.com.au
          </a>
          .
        </p>
      </noscript>
    </form>
  );
}
