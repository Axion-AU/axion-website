import { useEffect, useState } from 'react';
import ContactForm from '@/components/ContactForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { normalizeTopic, type TopicKey } from '@/data/contact';
import { captureSessionAttribution, trackSafeEvent } from '@/lib/attribution';
import {
  BUDGET_OPTIONS,
  FUNDING_OPTIONS,
  MATURITY_OPTIONS,
  NEED_OPTIONS,
  URGENCY_OPTIONS,
  getChallengesForNeed,
  shouldShowProjectUrl,
  shouldSuggestFreeSlopCheck,
  topicToNeed,
  type BudgetBand,
  type ClientNeed,
  type FundingStatus,
  type IntakeAttribution,
  type SoftwareMaturity,
  type Urgency,
} from '@/lib/intake/schema';

type Mode = 'guided' | 'direct';
type Step = 1 | 2 | 3 | 4;

interface FormState {
  need: ClientNeed;
  desiredOutcome: string;
  maturity: SoftwareMaturity;
  challenges: string[];
  projectUrl: string;
  budgetBand: BudgetBand;
  fundingStatus: FundingStatus;
  urgency: Urgency;
  name: string;
  email: string;
  organisation: string;
  role: string;
  notes: string;
}

const initialForm: FormState = {
  need: 'unsure',
  desiredOutcome: '',
  maturity: 'prototype',
  challenges: [],
  projectUrl: '',
  budgetBand: 'unsure',
  fundingStatus: 'exploring',
  urgency: 'this-month',
  name: '',
  email: '',
  organisation: '',
  role: '',
  notes: '',
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

export default function ClientIntakeFlow() {
  const [mode, setMode] = useState<Mode>('guided');
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<FormState>(initialForm);
  const [directTopic, setDirectTopic] = useState<TopicKey>('general');
  const [attribution, setAttribution] = useState<IntakeAttribution>({ channel: 'unknown' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitState, setSubmitState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [serverError, setServerError] = useState('');
  const [confirmation, setConfirmation] = useState<{
    referenceId: string;
    responseWindow: string;
    bookingUrl: string | null;
  } | null>(null);

  useEffect(() => {
    setAttribution(captureSessionAttribution());
    const syncFromUrl = () => {
      const sp = new URLSearchParams(window.location.search);
      const topic = sp.get('topic');
      const modeParam = sp.get('mode');
      if (modeParam === 'direct' || topic === 'policy' || topic === 'slopcheck') {
        setMode('direct');
      }
      if (topic) {
        setDirectTopic(normalizeTopic(topic));
        const mappedNeed = topicToNeed(topic);
        setForm((prev) => ({
          ...prev,
          need: mappedNeed,
          maturity: mappedNeed === 'new-product' ? 'idea' : prev.maturity,
        }));
      }
    };
    syncFromUrl();
    document.addEventListener('astro:page-load', syncFromUrl);
    return () => document.removeEventListener('astro:page-load', syncFromUrl);
  }, []);

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (serverError) setServerError('');
  }

  function toggleChallenge(value: string) {
    setForm((prev) => {
      const exists = prev.challenges.includes(value);
      return {
        ...prev,
        challenges: exists
          ? prev.challenges.filter((c) => c !== value)
          : [...prev.challenges, value],
      };
    });
  }

  function goToStep(nextStep: Step) {
    if (nextStep > step) {
      const stepErrors: Record<string, string> = {};
      if (step === 2 && form.desiredOutcome.trim().length < 10) {
        stepErrors.desiredOutcome =
          'Share a sentence or two about what you want to achieve (at least 10 characters).';
      }
      if (Object.keys(stepErrors).length > 0) {
        setErrors(stepErrors);
        return;
      }
    }
    if (step === 1 && nextStep === 2) {
      trackSafeEvent('intake_started', { need: form.need });
    }
    setErrors({});
    setStep(nextStep);
  }

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (form.desiredOutcome.trim().length < 10) {
      nextErrors.desiredOutcome = 'Enter at least 10 characters describing your goal.';
    }
    if (form.name.trim().length < 2) {
      nextErrors.name = 'Enter your name.';
    }
    if (!EMAIL_RE.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.desiredOutcome) setStep(2);
      return;
    }

    setSubmitState('submitting');
    setServerError('');

    try {
      const response = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          need: form.need,
          desiredOutcome: form.desiredOutcome,
          maturity: form.maturity,
          challenges: form.challenges,
          projectUrl: form.projectUrl,
          budgetBand: form.budgetBand,
          fundingStatus: form.fundingStatus,
          urgency: form.urgency,
          contact: {
            name: form.name,
            email: form.email,
            organisation: form.organisation,
            role: form.role,
            notes: form.notes,
          },
          attribution,
          website: '',
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        errors?: Record<string, string>;
        referenceId?: string;
        nextSteps?: { responseWindow?: string; bookingUrl?: string | null };
      } | null;

      if (!response.ok || !data?.ok) {
        if (data?.errors) setErrors(data.errors);
        setServerError(
          data?.message ??
            'Your brief could not be delivered right now. Please try again or email hello@axionventures.com.au.',
        );
        setSubmitState('error');
        return;
      }

      trackSafeEvent('intake_submitted', {
        need: form.need,
        channel: attribution.channel,
      });

      setConfirmation({
        referenceId: data.referenceId ?? 'Received',
        responseWindow: data.nextSteps?.responseWindow ?? 'Within two business days',
        bookingUrl: data.nextSteps?.bookingUrl ?? null,
      });
      setSubmitState('success');
    } catch {
      setServerError(
        'Your brief could not be delivered right now. Please try again or email hello@axionventures.com.au.',
      );
      setSubmitState('error');
    }
  }

  const visibleChallenges = getChallengesForNeed(form.need);
  const showUrl = shouldShowProjectUrl({ need: form.need, maturity: form.maturity });
  const showSlopCheckTip = shouldSuggestFreeSlopCheck({
    need: form.need,
    maturity: form.maturity,
  });

  if (submitState === 'success' && confirmation) {
    return (
      <div className="rounded-[4px] border border-obsidian bg-chalk p-7" role="status" aria-live="polite">
        <p className="label-mono text-orange-ink">Brief received · {confirmation.referenceId}</p>
        <h2 className="mt-4 text-3xl font-bold tracking-[-0.02em] text-obsidian">
          Thanks. We have your project brief.
        </h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-mid">
          Ethan will review what you shared and reply {confirmation.responseWindow.toLowerCase()} with
          suggested next steps or clarifying questions.
        </p>

        {confirmation.bookingUrl && (
          <div className="mt-6 border border-obsidian bg-chalk-raised p-5">
            <p className="label-mono text-cobalt">Optional next step</p>
            <p className="mt-2 text-sm text-ink-mid">
              Prefer to lock in a short introductory call straight away?
            </p>
            <a
              href={confirmation.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex h-10 items-center gap-2 rounded-[3px] bg-cobalt px-4 text-sm font-semibold text-chalk-raised transition-colors hover:bg-obsidian"
            >
              <span>Schedule a discovery call</span>
              <ArrowRightSvg />
            </a>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-5 border-t border-rule pt-5">
          <button
            type="button"
            onClick={() => {
              setSubmitState('idle');
              setConfirmation(null);
              setStep(1);
              setForm(initialForm);
            }}
            className="cursor-pointer font-mono text-[11px] font-semibold tracking-[0.02em] text-cobalt underline underline-offset-4"
          >
            Start another brief
          </button>
          <a
            href="mailto:hello@axionventures.com.au"
            className="font-mono text-[11px] font-medium text-ink-soft underline underline-offset-4 hover:text-obsidian"
          >
            hello@axionventures.com.au
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div
        role="tablist"
        aria-label="Enquiry format"
        className="grid grid-cols-2 border border-obsidian bg-chalk p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'guided'}
          onClick={() => setMode('guided')}
          className={`min-h-[40px] cursor-pointer whitespace-nowrap px-2 font-mono text-[10.5px] font-semibold transition-colors sm:px-3 sm:text-[11px] ${
            mode === 'guided' ? 'bg-obsidian text-chalk-raised' : 'text-ink-mid hover:text-obsidian'
          }`}
        >
          01 · Guided brief
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'direct'}
          onClick={() => setMode('direct')}
          className={`min-h-[40px] cursor-pointer whitespace-nowrap px-2 font-mono text-[10.5px] font-semibold transition-colors sm:px-3 sm:text-[11px] ${
            mode === 'direct' ? 'bg-obsidian text-chalk-raised' : 'text-ink-mid hover:text-obsidian'
          }`}
        >
          02 · Direct message
        </button>
      </div>

      {mode === 'direct' ? (
        <ContactForm initialTopic={directTopic} />
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
          <div className="flex items-baseline justify-between gap-4 border-b border-rule pb-4">
            <div>
              <h2 className="text-xl font-bold tracking-[-0.02em] text-obsidian">
                Start an engineering brief
              </h2>
              <p className="mt-1 text-sm text-ink-soft">
                Plain-English questions—no technical specification required.
              </p>
            </div>
            <span className="shrink-0 font-mono text-[11px] font-semibold text-orange-ink tabular">
              Step {step} of 4
            </span>
          </div>

          {serverError && (
            <p
              className="rounded-[4px] border border-orange-ink bg-orange-wash px-4 py-3 text-sm font-medium text-obsidian"
              role="alert"
            >
              {serverError}
            </p>
          )}

          {step === 1 && (
            <fieldset className="flex flex-col gap-3">
              <legend className="label-mono mb-1 text-ink-soft">
                What brings you here?
              </legend>
              <div className="grid gap-2.5">
                {NEED_OPTIONS.map((option) => {
                  const selected = form.need === option.value;
                  return (
                    <label
                      key={option.value}
                      className={`flex cursor-pointer items-start gap-3 border p-3.5 transition-colors ${
                        selected
                          ? 'border-obsidian bg-chalk ring-1 ring-obsidian'
                          : 'border-rule-strong bg-chalk-raised hover:border-cobalt'
                      }`}
                    >
                      <input
                        type="radio"
                        name="need"
                        value={option.value}
                        checked={selected}
                        onChange={() => {
                          updateField('need', option.value);
                          if (option.value === 'new-product') {
                            updateField('maturity', 'idea');
                          } else if (form.maturity === 'idea') {
                            updateField('maturity', 'prototype');
                          }
                        }}
                        className="mt-1 accent-cobalt"
                      />
                      <span>
                        <span className="block text-sm font-semibold text-obsidian">
                          {option.label}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-ink-soft">
                          {option.description}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
              <div className="mt-2 flex justify-end">
                <Button type="button" onClick={() => goToStep(2)}>
                  <span>Continue</span>
                  <ArrowRightSvg />
                </Button>
              </div>
            </fieldset>
          )}

          {step === 2 && (
            <div className="flex flex-col gap-5">
              <div>
                <label htmlFor="desiredOutcome" className="label-mono block text-ink-soft">
                  What outcome are you aiming for? <span className="text-orange-ink">*</span>
                </label>
                <Textarea
                  id="desiredOutcome"
                  name="desiredOutcome"
                  value={form.desiredOutcome}
                  onChange={(e) => updateField('desiredOutcome', e.target.value)}
                  placeholder="For example: get our prototype ready for paying customers, add a customer portal, or review a contractor codebase before handover."
                  rows={3}
                  aria-invalid={Boolean(errors.desiredOutcome)}
                  className="mt-2 min-h-[100px]"
                />
                {errors.desiredOutcome && (
                  <p className="mt-2 text-xs font-medium text-orange-ink">{errors.desiredOutcome}</p>
                )}
              </div>

              <div>
                <label htmlFor="maturity" className="label-mono block text-ink-soft">
                  Current stage of the software
                </label>
                <select
                  id="maturity"
                  name="maturity"
                  value={form.maturity}
                  onChange={(e) => updateField('maturity', e.target.value as SoftwareMaturity)}
                  className="mt-2 flex h-11 w-full rounded-[4px] border border-rule-strong bg-chalk-raised px-3.5 text-sm text-obsidian focus-visible:border-cobalt focus-visible:outline-none"
                >
                  {MATURITY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} — {opt.description}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <p className="label-mono text-ink-soft">Any specific concerns? (optional)</p>
                <div className="mt-2 grid gap-2">
                  {visibleChallenges.map((item) => {
                    const checked = form.challenges.includes(item.value);
                    return (
                      <label
                        key={item.value}
                        className={`flex cursor-pointer items-start gap-2.5 border px-3 py-2.5 text-xs transition-colors ${
                          checked
                            ? 'border-cobalt bg-chalk text-obsidian'
                            : 'border-rule bg-chalk-raised text-ink-mid hover:border-rule-strong'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleChallenge(item.value)}
                          className="mt-0.5 accent-cobalt"
                        />
                        <span>{item.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {showUrl && (
                <div>
                  <label htmlFor="projectUrl" className="label-mono block text-ink-soft">
                    App URL or repository link (optional)
                  </label>
                  <Input
                    id="projectUrl"
                    name="projectUrl"
                    type="url"
                    value={form.projectUrl}
                    onChange={(e) => updateField('projectUrl', e.target.value)}
                    placeholder="https://... or github.com/org/repo"
                    className="mt-2"
                  />
                </div>
              )}

              {showSlopCheckTip && (
                <div className="border border-rule-strong bg-chalk p-3.5 text-xs leading-relaxed text-ink-mid">
                  Want an immediate automated check first?{' '}
                  <a
                    href="https://slopcheck.axionventures.com.au"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-cobalt underline underline-offset-2"
                  >
                    Run SlopCheck Free in your browser
                  </a>{' '}
                  on a public repo or local ZIP—or continue here for direct engineering help.
                </div>
              )}

              <div className="flex items-center justify-between gap-4 border-t border-rule pt-4">
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className="cursor-pointer font-mono text-[11px] font-semibold text-ink-mid underline underline-offset-4 hover:text-obsidian"
                >
                  Back
                </button>
                <Button type="button" onClick={() => goToStep(3)}>
                  <span>Continue</span>
                  <ArrowRightSvg />
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="flex flex-col gap-5">
              <div>
                <label htmlFor="budgetBand" className="label-mono block text-ink-soft">
                  Indicative budget range
                </label>
                <select
                  id="budgetBand"
                  name="budgetBand"
                  value={form.budgetBand}
                  onChange={(e) => updateField('budgetBand', e.target.value as BudgetBand)}
                  className="mt-2 flex h-11 w-full rounded-[4px] border border-rule-strong bg-chalk-raised px-3.5 text-sm text-obsidian focus-visible:border-cobalt focus-visible:outline-none"
                >
                  {BUDGET_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} — {opt.description}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-ink-soft">
                  We work across small fixed-fee reviews and larger builds—selecting &ldquo;Not sure
                  yet&rdquo; or a smaller range never disqualifies your enquiry.
                </p>
              </div>

              <div>
                <label htmlFor="fundingStatus" className="label-mono block text-ink-soft">
                  How the work is funded
                </label>
                <select
                  id="fundingStatus"
                  name="fundingStatus"
                  value={form.fundingStatus}
                  onChange={(e) => updateField('fundingStatus', e.target.value as FundingStatus)}
                  className="mt-2 flex h-11 w-full rounded-[4px] border border-rule-strong bg-chalk-raised px-3.5 text-sm text-obsidian focus-visible:border-cobalt focus-visible:outline-none"
                >
                  {FUNDING_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="urgency" className="label-mono block text-ink-soft">
                  Timeframe
                </label>
                <select
                  id="urgency"
                  name="urgency"
                  value={form.urgency}
                  onChange={(e) => updateField('urgency', e.target.value as Urgency)}
                  className="mt-2 flex h-11 w-full rounded-[4px] border border-rule-strong bg-chalk-raised px-3.5 text-sm text-obsidian focus-visible:border-cobalt focus-visible:outline-none"
                >
                  {URGENCY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} — {opt.description}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-rule pt-4">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="cursor-pointer font-mono text-[11px] font-semibold text-ink-mid underline underline-offset-4 hover:text-obsidian"
                >
                  Back
                </button>
                <Button type="button" onClick={() => goToStep(4)}>
                  <span>Continue</span>
                  <ArrowRightSvg />
                </Button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="flex flex-col gap-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="intake-name" className="label-mono block text-ink-soft">
                    Name <span className="text-orange-ink">*</span>
                  </label>
                  <Input
                    id="intake-name"
                    name="name"
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    className="mt-2"
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs font-medium text-orange-ink">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="intake-email" className="label-mono block text-ink-soft">
                    Email <span className="text-orange-ink">*</span>
                  </label>
                  <Input
                    id="intake-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    className="mt-2"
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs font-medium text-orange-ink">{errors.email}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="intake-org" className="label-mono block text-ink-soft">
                    Organisation (optional)
                  </label>
                  <Input
                    id="intake-org"
                    name="organisation"
                    autoComplete="organization"
                    value={form.organisation}
                    onChange={(e) => updateField('organisation', e.target.value)}
                    className="mt-2"
                  />
                </div>

                <div>
                  <label htmlFor="intake-role" className="label-mono block text-ink-soft">
                    Your role (optional)
                  </label>
                  <Input
                    id="intake-role"
                    name="role"
                    value={form.role}
                    onChange={(e) => updateField('role', e.target.value)}
                    placeholder="Founder, Operations Lead, CTO"
                    className="mt-2"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="intake-notes" className="label-mono block text-ink-soft">
                  Anything else we should know? (optional)
                </label>
                <Textarea
                  id="intake-notes"
                  name="notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => updateField('notes', e.target.value)}
                  className="mt-2 min-h-[88px]"
                />
              </div>

              <div className="sr-only" aria-hidden="true">
                <label htmlFor="intake-website">Leave blank</label>
                <input
                  id="intake-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  defaultValue=""
                />
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-rule pt-4">
                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className="cursor-pointer font-mono text-[11px] font-semibold text-ink-mid underline underline-offset-4 hover:text-obsidian"
                >
                  Back
                </button>
                <Button type="submit" disabled={submitState === 'submitting'}>
                  <span>{submitState === 'submitting' ? 'Sending brief...' : 'Send project brief'}</span>
                  <ArrowRightSvg />
                </Button>
              </div>
              <p className="font-mono text-[11px] text-ink-soft">
                Replies arrive within two business days.{' '}
                <a href="/policies/privacy" className="underline underline-offset-2 hover:text-obsidian">
                  Privacy policy
                </a>
                .
              </p>
            </div>
          )}
        </form>
      )}
    </div>
  );
}
