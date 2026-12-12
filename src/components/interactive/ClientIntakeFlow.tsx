import { useEffect, useRef, useState } from 'react';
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
type Direction = 'forward' | 'backward';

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

const STEP_TITLES: Record<Step, string> = {
  1: 'What brings you here?',
  2: 'About the software',
  3: 'Budget and timing',
  4: 'Where should we reply?',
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
  const [direction, setDirection] = useState<Direction>('forward');
  const [hasNavigated, setHasNavigated] = useState(false);
  const [form, setForm] = useState<FormState>(initialForm);
  const [directTopic, setDirectTopic] = useState<TopicKey>('general');
  const [decisionBrief, setDecisionBrief] = useState('');
  const [attribution, setAttribution] = useState<IntakeAttribution>({ channel: 'unknown' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitState, setSubmitState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [serverError, setServerError] = useState('');
  const [confirmation, setConfirmation] = useState<{
    referenceId: string;
    responseWindow: string;
    bookingUrl: string | null;
  } | null>(null);
  const stepFocusRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    setAttribution(captureSessionAttribution());
    const syncFromUrl = () => {
      const sp = new URLSearchParams(window.location.search);
      const topic = sp.get('topic');
      const modeParam = sp.get('mode');
      try {
        const savedBrief = window.sessionStorage.getItem('axion.repair-tool.brief') ?? '';
        if (savedBrief) setDecisionBrief(savedBrief);
      } catch {
        // Continue without the optional browser-local brief.
      }
      if (modeParam === 'direct' || topic === 'policy' || topic === 'slopcheck' || topic === 'tender-check') {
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

  useEffect(() => {
    if (!decisionBrief) return;
    setForm((previous) => previous.notes.includes(decisionBrief)
      ? previous
      : { ...previous, notes: [decisionBrief, previous.notes].filter(Boolean).join('\n\n') });
  }, [decisionBrief]);

  function clearDecisionBrief() {
    try { window.sessionStorage.removeItem('axion.repair-tool.brief'); } catch { /* ignore storage restrictions */ }
    if (decisionBrief) {
      setForm((previous) => ({ ...previous, notes: previous.notes.replace(decisionBrief, '').trim() }));
    }
    setDecisionBrief('');
  }

  const removeDecisionBrief = clearDecisionBrief;

  useEffect(() => {
    if (hasNavigated && mode === 'guided' && submitState !== 'success') {
      stepFocusRef.current?.focus({ preventScroll: true });
    }
  }, [step, hasNavigated, mode, submitState]);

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
    setDirection(nextStep >= step ? 'forward' : 'backward');
    setHasNavigated(true);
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
      if (nextErrors.desiredOutcome) {
        setDirection('backward');
        setHasNavigated(true);
        setStep(2);
      }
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
      clearDecisionBrief();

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
      <div
        className="intake-step-forward rounded-[4px] border border-obsidian bg-chalk p-7"
        role="status"
        aria-live="polite"
      >
        <p className="label-mono text-orange-ink">Brief sent · {confirmation.referenceId}</p>
        <h2 className="mt-4 text-3xl font-bold tracking-[-0.02em] text-obsidian">
          Thanks. We have your brief.
        </h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-mid">
          We&rsquo;ll review what you shared and reply {confirmation.responseWindow.toLowerCase()} with
          suggested next steps or any follow-up questions.
        </p>

        {confirmation.bookingUrl && (
          <div className="mt-6 border border-obsidian bg-chalk-raised p-5">
            <p className="label-mono text-cobalt">Book a call</p>
            <p className="mt-2 text-sm text-ink-mid">
              If you prefer to pick a time for an introductory conversation now, use the calendar
              link below.
            </p>
            <a
              href={confirmation.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex h-10 items-center gap-2 rounded-[4px] bg-cobalt px-4 text-sm font-semibold text-chalk-raised transition-colors hover:bg-obsidian"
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
              setHasNavigated(false);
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

  const transitionClass = hasNavigated
    ? direction === 'forward'
      ? 'intake-step-forward'
      : 'intake-step-backward'
    : '';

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
          className={`min-h-[40px] cursor-pointer whitespace-nowrap px-2 font-mono text-[11px] font-semibold transition-colors sm:px-3 ${
            mode === 'guided' ? 'bg-obsidian text-chalk-raised' : 'text-ink-mid hover:text-obsidian'
          }`}
        >
          Project brief
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'direct'}
          onClick={() => setMode('direct')}
          className={`min-h-[40px] cursor-pointer whitespace-nowrap px-2 font-mono text-[11px] font-semibold transition-colors sm:px-3 ${
            mode === 'direct' ? 'bg-obsidian text-chalk-raised' : 'text-ink-mid hover:text-obsidian'
          }`}
        >
          Direct message
        </button>
      </div>

      {mode === 'direct' ? (
        <div className="intake-step-forward">
          <ContactForm
            initialTopic={directTopic}
            initialMessage={decisionBrief}
            onRemoveBrief={removeDecisionBrief}
            onSubmitSuccess={clearDecisionBrief}
          />
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
          <div className="border-b border-rule pb-4">
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <h2
                  ref={stepFocusRef}
                  tabIndex={-1}
                  className="text-xl font-bold tracking-[-0.02em] text-obsidian focus:outline-none"
                >
                  {STEP_TITLES[step]}
                </h2>
                <p className="mt-1 text-sm text-ink-soft">
                  Four short steps so we can reply with something useful.
                </p>
              </div>
              <span className="shrink-0 font-mono text-[11px] font-semibold text-orange-ink tabular">
                Step {step} of 4
              </span>
            </div>
            <div
              className="mt-4 h-[2px] w-full bg-chalk-ash"
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={4}
              aria-valuenow={step}
              aria-label="Project brief progress"
            >
              <div
                className="h-full w-full origin-left bg-cobalt transition-transform duration-200 ease-out"
                style={{ transform: `scaleX(${step / 4})` }}
              />
            </div>
          </div>

          {serverError && (
            <p
              className="flex items-start gap-2.5 rounded-[4px] border border-orange-ink bg-orange-wash px-4 py-3 text-sm font-medium text-obsidian"
              role="alert"
            >
              <svg viewBox="0 0 16 16" fill="none" className="mt-0.5 h-4 w-4 shrink-0 text-orange-ink" aria-hidden="true">
                <path d="M8 2L14.5 13.5H1.5L8 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="miter" />
                <path d="M8 6.2V9.4M8 11.4V11.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
              </svg>
              <span>{serverError}</span>
            </p>
          )}

          <div key={step} className={transitionClass}>
            {step === 1 && (
              <fieldset className="flex flex-col gap-3">
                <legend className="sr-only">What brings you here?</legend>
                <div className="grid gap-2.5">
                  {NEED_OPTIONS.map((option) => {
                    const selected = form.need === option.value;
                    return (
                      <label
                        key={option.value}
                        className={`flex cursor-pointer items-start gap-3 border p-3.5 transition-colors ${
                          selected
                            ? 'border-cobalt bg-cobalt-wash ring-1 ring-cobalt'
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
                    placeholder="Example: get our prototype ready for paying customers, add a client portal, or review a contractor codebase before handover."
                    rows={3}
                    aria-invalid={Boolean(errors.desiredOutcome)}
                    aria-describedby={errors.desiredOutcome ? 'desiredOutcome-error' : undefined}
                    className="mt-2 min-h-[100px]"
                  />
                  {errors.desiredOutcome && (
                    <p id="desiredOutcome-error" className="mt-2 text-xs font-medium text-orange-ink">
                      {errors.desiredOutcome}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="maturity" className="label-mono block text-ink-soft">
                    Where the software stands today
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
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <p className="label-mono text-ink-soft">Main issues right now (optional)</p>
                  <div className="mt-2 grid gap-2">
                    {visibleChallenges.map((item) => {
                      const checked = form.challenges.includes(item.value);
                      return (
                        <label
                          key={item.value}
                          className={`flex cursor-pointer items-start gap-2.5 border px-3 py-2.5 text-xs transition-colors ${
                            checked
                              ? 'border-cobalt bg-cobalt-wash text-obsidian'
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
                    Want an automated first look before we talk?{' '}
                    <a
                      href="https://slopcheck.axionventures.com.au"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-cobalt underline underline-offset-2"
                    >
                      Run SlopCheck Free in your browser
                    </a>{' '}
                    on a public repository or local ZIP archive, or continue here for direct help.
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
                        {opt.label} ({opt.description})
                      </option>
                    ))}
                  </select>
                  <p className="mt-1.5 text-xs text-ink-soft">
                    A rough range helps us suggest the right size of engagement. Choosing
                    &ldquo;Not sure yet&rdquo; is fine.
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
                    Target timeframe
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
                        {opt.label}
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
                      aria-describedby={errors.name ? 'intake-name-error' : undefined}
                      className="mt-2"
                    />
                    {errors.name && (
                      <p id="intake-name-error" className="mt-1.5 text-xs font-medium text-orange-ink">{errors.name}</p>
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
                      aria-describedby={errors.email ? 'intake-email-error' : undefined}
                      className="mt-2"
                    />
                    {errors.email && (
                      <p id="intake-email-error" className="mt-1.5 text-xs font-medium text-orange-ink">{errors.email}</p>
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
                      Role (optional)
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
                    Anything else worth sharing? (optional)
                  </label>
                  {decisionBrief && (
                    <button type="button" onClick={removeDecisionBrief} className="mt-2 text-xs text-cobalt underline underline-offset-4">
                      Remove the decision tool summary
                    </button>
                  )}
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
                    <span>
                      {submitState === 'submitting' ? 'Sending brief...' : 'Send project brief'}
                    </span>
                    <ArrowRightSvg />
                  </Button>
                </div>
                <p className="font-mono text-[11px] text-ink-soft">
                  Replies arrive within two business days.{' '}
                  <a
                    href="/policies/privacy"
                    className="underline underline-offset-2 hover:text-obsidian"
                  >
                    Privacy policy
                  </a>
                  .
                </p>
              </div>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
