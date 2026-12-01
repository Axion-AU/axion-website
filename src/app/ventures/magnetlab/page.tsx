import { pageMetadata } from '@/lib/site';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, GitBranch, Lightbulb, User, Users } from 'lucide-react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';

export default function MagnetLabVenturePage() {
  return (
    <div className="container mx-auto max-w-screen-lg px-4 py-16 md:py-24">
      <Button asChild variant="outline" className="mb-8">
        <Link href="/ventures">
          <ArrowLeft className="mr-2" />
          Back to Ventures
        </Link>
      </Button>

      <div className="space-y-16">
        <header className="space-y-4 text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl font-headline text-accent">
            MagnetLab
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            An early-stage AI automation startup that served as the incubator for the SPARC engine.
          </p>
          <div className="flex justify-center flex-wrap gap-2">
            <Badge variant="secondary">Previous Venture</Badge>
            <Badge variant="outline">SaaS</Badge>
            <Badge variant="outline">AI</Badge>
            <Badge variant="outline">Lessons Learned</Badge>
          </div>
        </header>

        <section className="prose prose-invert lg:prose-xl mx-auto text-muted-foreground max-w-none">
          <p className="lead">
            MagnetLab didn&apos;t work. Two co-founders, both capable, completely misaligned on what
            we were actually building — and neither of us wanted to say it out loud for about six
            months too long. The venture stalled. SPARC survived.
          </p>
        </section>

        <section>
          <h2 className="text-3xl font-bold font-headline text-center mb-10">
            What it was
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            <Card className="bg-card/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-3"><Users className="text-accent"/>Dual Mission</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                <p>The venture had two primary goals: to build a sustainable business and to serve as a critical portfolio piece to help its early-career team members break into the technology industry.</p>
              </CardContent>
            </Card>
            <Card className="bg-card/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-3"><GitBranch className="text-accent"/>Technology &amp; Strategy</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                <p>As Co-Founder & Lead Engineer, Ethan architected the company&apos;s core proprietary asset: the SPARC development engine. The business strategy was to use SPARC as an internal tool to rapidly build software products for clients.</p>
              </CardContent>
            </Card>
          </div>
        </section>

        <section>
          <h2 className="text-3xl font-bold font-headline text-center mb-10">
            What went wrong
          </h2>
          <Card className="bg-card/50 border-accent">
            <CardHeader>
              <CardTitle className="flex items-center gap-3"><Lightbulb className="text-accent"/>The Importance of a Cohesive Vision</CardTitle>
              <CardDescription>
                The most critical lesson from MagnetLab was the danger of foundational fractures in a founding team.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-muted-foreground space-y-4">
              <p>
                The venture eventually stalled due to an irreconcilable misalignment in strategic vision between the co-founders. One path favored pivoting toward building proprietary AI solutions, while the other focused on a digital agency model.
              </p>
              <p>
                This experience solidified a rule: <strong>a clear vision and a defined business plan must exist before bringing on partners.</strong> Not after. Bringing people in before that&apos;s settled doesn&apos;t give you momentum — it gives you a negotiation.
              </p>
              <p>
                SPARC was developed independently and stayed with me. That&apos;s now the foundation of Axion.
              </p>
            </CardContent>
          </Card>
        </section>

        <div className="text-center pt-8">
          <Button asChild size="lg">
            <Link href="/about">Explore Our Approach</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export const metadata = pageMetadata('/ventures/magnetlab', 'MagnetLab', 'A past software venture and an early setting for the development of SPARC.');
