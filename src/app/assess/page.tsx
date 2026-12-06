import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  FileSearch,
  Route,
  ListChecks,
  Smartphone,
  FileText,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import Link from 'next/link';

export const metadata = {
  title: 'Platform Discovery & Assessment | Axion Ventures',
  description:
    "Know what you actually have before you commit to rebuilding or refactoring it. A fixed-fee, two-week assessment that tells you in plain English which way to spend your next budget line.",
};

const outputs = [
  {
    icon: FileSearch,
    title: 'A plain-English picture of the platform',
    body: 'What exists, what is duplicated, what is unused, where the sign-in actually lives.',
  },
  {
    icon: Route,
    title: 'A recommended route',
    body: 'Repair what is sound, or consolidate what has drifted apart — with the reasoning in words, not architecture.',
  },
  {
    icon: ListChecks,
    title: 'A prioritised issue list',
    body: 'What must be fixed before anything ships, in order, with a rough sense of effort.',
  },
  {
    icon: Smartphone,
    title: 'A recommendation on what to fund first',
    body: 'What the first version should be, and who it serves — so the decision is a choice, not a gamble.',
  },
  {
    icon: FileText,
    title: 'A costed brief for a build partner',
    body: 'Scope, assumptions, risks and the questions any serious bidder will ask.',
  },
];

export default function AssessPage() {
  return (
    <div className="container mx-auto max-w-screen-xl px-4 py-16 md:py-24">
      <div className="mx-auto max-w-3xl text-center mb-16">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl font-headline mb-6">
          Before you rebuild it, know what you&apos;re dealing with
        </h1>
        <p className="text-lg text-muted-foreground">
          A fixed-fee, two-week assessment that tells you, in plain English, whether to
          repair your platform, consolidate it, or step back — before you spend hundreds
          of thousands finding out the hard way.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-6 mb-20">
        <Card className="max-w-[220px] bg-card/50 border-border/50 text-center">
          <CardHeader className="pb-2">
            <CardTitle className="font-headline text-3xl">2 weeks</CardTitle>
          </CardHeader>
          <CardDescription>from access being granted</CardDescription>
        </Card>
        <Card className="max-w-[220px] bg-card/50 border-border/50 text-center">
          <CardHeader className="pb-2">
            <CardTitle className="font-headline text-3xl">Fixed fee</CardTitle>
          </CardHeader>
          <CardDescription>agreed up front, no hourly surprises</CardDescription>
        </Card>
        <Card className="max-w-[220px] bg-card/50 border-border/50 text-center">
          <CardHeader className="pb-2">
            <CardTitle className="font-headline text-3xl">Yours to keep</CardTitle>
          </CardHeader>
          <CardDescription>the findings belong to you, whoever you build it with</CardDescription>
        </Card>
      </div>

      <div className="mb-16">
        <h2 className="text-3xl font-bold font-headline text-center mb-4">
          What you get out of it
        </h2>
        <p className="text-center text-muted-foreground max-w-2xl mx-auto mb-8">
          Every deliverable is written for a non-technical reader — your board, your
          funder, or yourself. The point is that you can act on it.
        </p>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {outputs.map((o) => (
            <Card key={o.title} className="bg-card/50 border-border/50">
              <CardHeader>
                <o.icon className="h-8 w-8 text-accent mb-2" />
                <CardTitle className="text-lg font-headline">{o.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">{o.body}</p>
              </CardContent>
            </Card>
          ))}
          <Card className="bg-card/50 border-border/50 flex flex-col">
            <CardHeader className="flex-1">
              <ShieldAlert className="h-8 w-8 text-accent mb-2" />
              <CardTitle className="text-lg font-headline">Honest about scope</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm">
                We don&apos;t certify a platform as safe for live use, and we won&apos;t pretend
                one is. If safeguarding matters, we say plainly what still needs to happen.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="mb-16">
        <h2 className="text-3xl font-bold font-headline text-center mb-4">
          Two ways to start
        </h2>
        <p className="text-center text-muted-foreground max-w-2xl mx-auto mb-8">
          Not everyone needs two weeks. If you only want a second opinion before a
          decision, start with the smaller one.
        </p>
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <Card className="bg-card/50 border-border/50 flex flex-col">
            <CardHeader>
              <CardDescription>Second opinion</CardDescription>
              <CardTitle className="font-headline text-3xl">A$490</CardTitle>
              <CardDescription>fixed fee, three working days</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="text-muted-foreground text-sm mb-4">
                A one-page written read of your codebase and where the risk actually
                sits. No workshops, no call required. Useful when you have a specific
                decision in front of you and want an engineer&apos;s view of it.
              </p>
              <p className="text-muted-foreground text-sm">
                Send us read-only repository access and one paragraph on what you are
                deciding. You get the page back by email.
              </p>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-border/50 flex flex-col">
            <CardHeader>
              <CardDescription>Platform discovery</CardDescription>
              <CardTitle className="font-headline text-3xl">A$9,900</CardTitle>
              <CardDescription>fixed fee, two weeks from access</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="text-muted-foreground text-sm mb-4">
                The full assessment: the five outputs above, a week-one written update,
                a closing walkthrough and one round of revisions.
              </p>
              <p className="text-muted-foreground text-sm">
                Fees are in Australian dollars and exclude GST. If the scope turns out
                to be larger than described, we stop and agree a revised fee before
                continuing.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="mb-16">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl font-bold font-headline text-center mb-4">
            After the work: keeping it running
          </h2>
          <p className="text-center text-muted-foreground max-w-2xl mx-auto mb-8">
            An assessment, or a fix, is a moment in time. Software drifts after it — dependencies
            age, a provider changes an API, a disk fills up at 2am. Care is an optional monthly
            service for people who would rather hear about it from us than from a customer.
          </p>
          <Card className="bg-card/50 border-border/50">
            <CardHeader className="flex flex-row items-baseline justify-between gap-4 flex-wrap">
              <div>
                <CardDescription>Ongoing care</CardDescription>
                <CardTitle className="font-headline text-3xl">A$99 / month</CardTitle>
                <CardDescription>ex GST, month to month, cancel any time</CardDescription>
              </div>
              <p className="text-muted-foreground text-sm max-w-sm">
                No lock-in and no minimum term. It is a separate, optional service — not a
                retainer you have to sign to get the work done.
              </p>
            </CardHeader>
            <CardContent>
              <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-2 text-muted-foreground text-sm">
                <li>Monthly dependency and security patch pass</li>
                <li>Uptime and error monitoring, with alerts to you</li>
                <li>Quarterly backup-and-restore test</li>
                <li>One-page monthly report: what changed, what it means</li>
              </ul>
              <p className="text-muted-foreground text-sm mt-4">
                Fixing is not included — if the pass finds something that needs work, we quote it
                at a fixed price before touching anything. Most months there is nothing to quote.
              </p>
              <p className="text-muted-foreground text-sm mt-4">
                <span className="text-foreground font-medium">First month free.</span> We run the
                first pass and send you the report before you pay anything. If the report is not
                useful, you owe nothing and we part ways.
              </p>
              <a
                href="https://buy.stripe.com/7sYaEX2GgfHwbW4bZFasg02"
                data-analytics-event="assess_checkout_click"
                data-analytics-props='{"target":"care_plan","price":"A$99/month","currency":"AUD","interval":"month","surface":"assess"}'
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Start care <ArrowRight className="h-4 w-4" />
              </a>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="mx-auto max-w-3xl rounded-xl border border-border/50 bg-muted/40 p-8 md:p-12 text-center">
        <h2 className="text-2xl font-bold font-headline mb-3">
          Why it often costs more to guess
        </h2>
        <p className="text-muted-foreground mb-2">
          Platforms built quickly with AI tools tend to look smaller than they are.
          Beneath the surface there are usually duplicate systems, half-integrated
          backends and a sign-in path no one can fully explain.
        </p>
        <p className="text-muted-foreground mb-6">
          A two-week assessment at a fraction of the smallest build cost exists to make
          sure the next budget line goes the right way.
        </p>
        <Link
          href="/contact"
          data-analytics-event="assess_contact_click"
          data-analytics-props='{"target":"contact","surface":"assess"}'
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Talk to us about your platform <ArrowRight className="h-4 w-4" />
        </Link>
        <p className="text-muted-foreground text-xs mt-4">
          We&apos;re a small studio with 45 years of combined engineering experience behind
          us. The assessment stands on its own — no obligation to build with us afterwards.
        </p>
      </div>
    </div>
  );
}
