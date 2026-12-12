import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { topics, isValidTopic, normalizeTopic, type TopicKey } from '@/data/contact';

type Fields = {
  name: string;
  email: string;
  topic: TopicKey;
  organisation: string;
  message: string;
};

type FieldErrors = Partial<Record<keyof Fields, string>>;

const initialFields: Fields = {
  name: '',
  email: '',
  topic: 'general',
  organisation: '',
  message: '',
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

export default function ContactForm({
  initialTopic,
  initialMessage = '',
  onRemoveBrief,
  onSubmitSuccess,
}: {
  initialTopic?: TopicKey;
  initialMessage?: string;
  onRemoveBrief?: () => void;
  onSubmitSuccess?: () => void;
}) {
  const [fields, setFields] = useState<Fields>(() => ({
    ...initialFields,
    topic: initialTopic ?? 'general',
    message: initialMessage,
  }));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [formError, setFormError] = useState('');
  const [startedAt] = useState(() => Date.now());

  useEffect(() => {
    if (initialMessage) {
      setFields((current) => current.message.includes(initialMessage)
        ? current
        : { ...current, message: [initialMessage, current.message].filter(Boolean).join('\n\n') });
    }
  }, [initialMessage]);

  useEffect(() => {
    const syncTopic = () => {
      const param = new URLSearchParams(window.location.search).get('topic');
      if (param) {
        setFields((current) => ({ ...current, topic: normalizeTopic(param) }));
      }
    };
    syncTopic();
    document.addEventListener('astro:page-load', syncTopic);
    return () => document.removeEventListener('astro:page-load', syncTopic);
  }, []);

  function update<K extends keyof Fields>(key: K, value: Fields[K]) {
    setFields((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
    if (formError) setFormError('');
  }

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    if (fields.name.trim().length < 2) next.name = 'Enter your name.';
    if (!emailPattern.test(fields.email.trim())) next.email = 'Enter a valid email address.';
    if (fields.message.trim().length < 10) {
      next.message = 'Enter a message of at least 10 characters.';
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
      document.getElementById(first)?.focus();
      return;
    }

    setStatus('submitting');
    setFormError('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...fields,
          website: '',
          startedAt,
        }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { message?: string } | null;
        setFormError(
          data?.message ??
            'The message could not be sent. Please try again, or email hello@axionventures.com.au.',
        );
        setStatus('error');
        return;
      }

      try { window.sessionStorage.removeItem('axion.repair-tool.brief'); } catch { /* ignore storage restrictions */ }
      onSubmitSuccess?.();
      setStatus('success');
      setFields((current) => ({ ...initialFields, topic: current.topic }));
    } catch {
      setFormError(
        'The message could not be sent. Please try again, or email hello@axionventures.com.au.',
      );
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <div className="rounded-[4px] border border-obsidian bg-chalk p-7" role="status" aria-live="polite">
        <p className="label-mono text-orange-ink">Message sent</p>
        <h2 className="mt-4 text-3xl font-bold tracking-[-0.02em] text-obsidian">
          Thanks. We&rsquo;ll be in touch.
        </h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-mid">
          We&rsquo;ll get back to you, usually within two business days. If it is urgent, email{' '}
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
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      action="/api/contact"
      method="post"
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-6"
    >
      <div>
        <h2 className="text-xl font-bold tracking-[-0.02em] text-obsidian">Send an enquiry</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
          Choose a topic and tell us what you are working on.
        </p>
      </div>

      {formError && (
        <p
          className="flex items-start gap-2.5 rounded-[4px] border border-orange-ink bg-orange-wash px-4 py-3 text-sm font-medium text-obsidian"
          role="alert"
        >
          <svg viewBox="0 0 16 16" fill="none" className="mt-0.5 h-4 w-4 shrink-0 text-orange-ink" aria-hidden="true">
            <path d="M8 2L14.5 13.5H1.5L8 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="miter" />
            <path d="M8 6.2V9.4M8 11.4V11.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
          </svg>
          <span>{formError}</span>
        </p>
      )}

      <div>
        <label htmlFor="topic" className="label-mono block text-ink-soft">
          Topic <span className="text-orange-ink">*</span>
        </label>
        <select
          id="topic"
          name="topic"
          value={fields.topic}
          onChange={(event) => {
            const value = event.target.value;
            if (isValidTopic(value)) update('topic', value);
          }}
          className="mt-2 flex h-12 w-full rounded-[4px] border border-rule-strong bg-chalk-raised px-3.5 py-2.5 text-base text-obsidian transition-colors focus-visible:border-cobalt focus-visible:outline-none"
        >
          {topics.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="label-mono block text-ink-soft">
            Name <span className="text-orange-ink">*</span>
          </label>
          <Input
            id="name"
            name="name"
            autoComplete="name"
            value={fields.name}
            onChange={(event) => update('name', event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'name-error' : undefined}
            className="mt-2"
          />
          {errors.name && (
            <p id="name-error" className="mt-2 text-xs font-medium text-orange-ink">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="email" className="label-mono block text-ink-soft">
            Email <span className="text-orange-ink">*</span>
          </label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={fields.email}
            onChange={(event) => update('email', event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
            className="mt-2"
          />
          {errors.email && (
            <p id="email-error" className="mt-2 text-xs font-medium text-orange-ink">
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="organisation" className="label-mono block text-ink-soft">
          Organisation <span className="text-ink-faint">(optional)</span>
        </label>
        <Input
          id="organisation"
          name="organisation"
          autoComplete="organization"
          value={fields.organisation}
          onChange={(event) => update('organisation', event.target.value)}
          className="mt-2"
        />
      </div>

      <div>
        <label htmlFor="message" className="label-mono block text-ink-soft">
          What&rsquo;s going on? <span className="text-orange-ink">*</span>
        </label>
        {initialMessage && (
          <button
            type="button"
            onClick={() => {
              setFields((current) => ({ ...current, message: current.message.replace(initialMessage, '').trim() }));
              onRemoveBrief?.();
            }}
            className="mt-2 text-xs text-cobalt underline underline-offset-4"
          >
            Remove the decision tool summary
          </button>
        )}
        <Textarea
          id="message"
          name="message"
          value={fields.message}
          onChange={(event) => update('message', event.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'message-error' : 'message-hint'}
          className="mt-2"
          placeholder="The system, the people affected, what you have already tried, and any deadline."
        />
        {errors.message ? (
          <p id="message-error" className="mt-2 text-xs font-medium text-orange-ink">
            {errors.message}
          </p>
        ) : (
          <p id="message-hint" className="mt-2 text-xs text-ink-soft">
            A short description is enough. Please leave out passwords and sensitive personal records.
          </p>
        )}
      </div>

      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-4 border-t border-rule pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xs text-xs leading-relaxed text-ink-soft">
          We&rsquo;ll get back to you, usually within two business days. See our{' '}
          <a href="/policies/privacy" className="underline decoration-cobalt">
            privacy policy
          </a>
          .
        </p>
        <Button type="submit" disabled={status === 'submitting'} className="sm:min-w-44">
          <span>{status === 'submitting' ? 'Sending…' : 'Send enquiry'}</span>
          <ArrowRightSvg />
        </Button>
      </div>

      <noscript>
        <p className="text-sm text-ink-mid">
          This form works without JavaScript. If it does not, email{' '}
          <a href="mailto:hello@axionventures.com.au" className="underline decoration-cobalt">
            hello@axionventures.com.au
          </a>
          .
        </p>
      </noscript>
    </form>
  );
}
