'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';

const money = (n: number) =>
  (n < 0 ? '–$' : '$') + Math.abs(n).toFixed(2);

const AUDIT_MAILTO =
  'mailto:hello@axionventures.com.au?subject=Full%20menu%20audit&body=Restaurant%3A%20%0APlatforms%20and%20rates%3A%20%0AApprox%20delivery%20orders%20per%20month%3A%20';

export default function AfterTheCutPage() {
  const [price, setPrice] = useState('24');
  const [food, setFood] = useState('7.50');
  const [pack, setPack] = useState('1.20');
  const [rate, setRate] = useState('30');
  const [orders, setOrders] = useState('400');
  const [gstRegistered, setGstRegistered] = useState(true);

  const r = useMemo(() => {
    const p = Math.max(0, parseFloat(price) || 0);
    const f = Math.max(0, parseFloat(food) || 0);
    const k = Math.max(0, parseFloat(pack) || 0);
    const rt = Math.min(45, Math.max(0, parseFloat(rate) || 0)) / 100;
    const o = Math.max(0, parseFloat(orders) || 0);

    const comm = p * rt;

    let gst = 0;
    let netSale = p;
    let foodNet = f;
    let packNet = k;
    let commGst = 0;
    let cash = 0;

    if (gstRegistered) {
      gst = p / 11;
      netSale = p - gst;
      foodNet = f / 1.1;
      packNet = k / 1.1;
      commGst = comm * 0.1;
      cash = p - (comm + commGst) - f - k;
    }

    const contrib = netSale - comm - foodNet - packNet;
    const margin = netSale > 0 ? (contrib / netSale) * 100 : 0;

    let breakEven = NaN;
    if (gstRegistered) {
      const denom = 10 / 11 - rt;
      breakEven = denom > 0 ? (f + k) / 1.1 / denom : NaN;
    } else {
      const denom = 1 - rt;
      breakEven = denom > 0 ? (f + k) / denom : NaN;
    }

    return { p, comm, gst, netSale, foodNet, packNet, commGst, cash, contrib, margin, breakEven, o };
  }, [price, food, pack, rate, orders, gstRegistered]);

  const verdict = (() => {
    if (r.contrib < 0) {
      return {
        bad: true,
        text: `At this price and commission you are paying to sell this dish. Every order loses ${money(
          -r.contrib
        )} once GST is settled.`,
      };
    }
    if (r.margin < 55) {
      return {
        bad: true,
        text: `This dish leaves ${r.margin.toFixed(
          0
        )}% of your net sale. That has to cover wages, rent and power before it is profit.`,
      };
    }
    return {
      bad: false,
      text: `This dish contributes ${money(r.contrib)} per order, which is ${r.margin.toFixed(
        0
      )}% of your net sale.`,
    };
  })();

  return (
    <div className="container mx-auto max-w-screen-xl px-4 py-16 md:py-24">
      <div className="mx-auto max-w-3xl mb-14">
        <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
          After the Cut, for Australian restaurants
        </p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl font-headline mt-4 mb-5">
          What the delivery apps actually leave you
        </h1>
        <p className="text-lg text-muted-foreground">
          Commission is charged on the GST-inclusive menu price, and you claim the GST on it back.
          The GST you collected on the sale, you do not. Most calculators treat one of those two as
          free money, so their answer is neither your cash nor your margin. Put one dish in and see
          both.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-16">
        <Card className="bg-card/50 border-border/50">
          <CardContent className="pt-6 space-y-5">
            <div>
              <Label htmlFor="price">Menu price (incl. GST)</Label>
              <Input id="price" type="number" min="0" step="0.5" value={price} onChange={(e) => setPrice(e.target.value)} className="mt-2" />
            </div>
            <div>
              <Label htmlFor="food">Food cost per serve</Label>
              <Input id="food" type="number" min="0" step="0.25" value={food} onChange={(e) => setFood(e.target.value)} className="mt-2" />
            </div>
            <div>
              <Label htmlFor="pack">Packaging per order</Label>
              <Input id="pack" type="number" min="0" step="0.1" value={pack} onChange={(e) => setPack(e.target.value)} className="mt-2" />
            </div>
            <div>
              <Label htmlFor="rate">Platform commission (%)</Label>
              <Input id="rate" type="number" min="0" max="45" step="1" value={rate} onChange={(e) => setRate(e.target.value)} className="mt-2" />
              <p className="text-xs text-muted-foreground mt-1.5">Uber Eats and DoorDash sit around 30%.</p>
            </div>
            <div>
              <Label htmlFor="orders">Delivery orders per month</Label>
              <Input id="orders" type="number" min="0" step="10" value={orders} onChange={(e) => setOrders(e.target.value)} className="mt-2" />
            </div>
            <div className="flex items-start gap-3">
              <Checkbox id="gstreg" checked={gstRegistered} onCheckedChange={(v) => setGstRegistered(Boolean(v))} className="mt-1" />
              <div>
                <Label htmlFor="gstreg" className="text-sm">GST registered</Label>
                <p className="text-xs text-muted-foreground mt-1">Most venues turning over $75k or more are. It changes what you actually keep.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50">
          <CardContent className="pt-6">
            <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">You keep, per order</p>
            <p className={`font-headline text-5xl mt-2 mb-1 ${r.contrib < 0 ? 'text-destructive' : 'text-foreground'}`}>
              {money(r.contrib)}
            </p>
            <p className="text-sm text-muted-foreground mb-5">
              {r.netSale > 0 ? `${r.margin.toFixed(1)}% of what you actually earn on the sale` : 'Enter a menu price'}
            </p>

            <div className="space-y-0 text-sm">
              <Row label="Menu price" value={money(r.p)} />
              <Row label={gstRegistered ? 'Less GST collected (owed to the ATO)' : 'GST not applicable'} value={`–${money(r.gst)}`} />
              <Row label="Less commission" value={`–${money(r.comm)}`} />
              <Row label={gstRegistered ? 'Commission GST (claimed back)' : 'No GST on commission'} value={gstRegistered ? `+${money(r.commGst)}` : money(0)} />
              <Row label="Less food cost" value={`–${money(r.foodNet)}`} />
              <Row label={gstRegistered ? 'Less packaging (ex GST)' : 'Less packaging'} value={`–${money(r.packNet)}`} />
              <Row label="Left for rent, wages, power and you" value={money(r.contrib)} total />
            </div>

            <div className={`mt-5 rounded-lg border p-4 text-sm ${verdict.bad ? 'border-destructive/30 bg-destructive/5 text-foreground' : 'border-border bg-muted/40 text-foreground'}`}>
              {verdict.text}
            </div>

            <div className="mt-5 space-y-0 text-sm">
              <Row label="Per month on this dish" value={money(r.contrib * r.o)} />
              <Row label="Cash in hand before the BAS" value={money(r.cash)} />
              <Row label="Price needed to break even" value={isFinite(r.breakEven) ? money(r.breakEven) : 'not possible'} />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="border-t border-border/50 pt-12 mb-16">
        <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">If you want the whole menu done</p>
        <h2 className="text-3xl font-bold font-headline mt-3 mb-3">
          One dish is a sample. The expensive ones are the dishes you have not checked.
        </h2>
        <p className="text-muted-foreground max-w-2xl mb-8">
          Send your menu and your platform rates and you get every dish run through the same maths,
          ranked worst first, with the ones that lose money flagged and a price suggested for each.
        </p>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl">
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardDescription>Full menu audit</CardDescription>
              <CardTitle className="font-headline text-3xl">A$199</CardTitle>
              <CardDescription>one-off, back within two working days</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm">
                Every dish, ranked by what it actually contributes after commission, GST, food and
                packaging. The losers named, and the price each one needs.
              </p>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardDescription>Monthly re-check</CardDescription>
              <CardTitle className="font-headline text-3xl">
                A$39<span className="text-lg font-sans text-muted-foreground"> /month</span>
              </CardTitle>
              <CardDescription>after the first audit, cancel any time</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm">
                We re-run it when a platform changes its rates or you change your menu, and tell you
                what moved. No dashboard to learn, no login.
              </p>
            </CardContent>
          </Card>
        </div>

        <a href={AUDIT_MAILTO} className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground hover:bg-primary/90 mt-8">
          Ask for the full menu audit <ArrowRight className="h-4 w-4" />
        </a>
        <p className="text-xs text-muted-foreground mt-3">
          Reply with your menu and we will confirm the price before you pay anything.
        </p>
      </div>

      <div className="max-w-3xl space-y-5 text-sm text-muted-foreground leading-relaxed">
        <p>
          <strong className="text-foreground">Why the numbers surprise people.</strong> On a $24 dish
          at 30%, the platform takes $7.20. If you are GST registered you pay $7.92 and claim the
          $0.72 back, so the commission really costs you $7.20, not $7.92. Your food and packaging
          costs behave the same way, because you claim the GST back. What you cannot claim back is
          the $2.18 of GST you collected on the sale. That was never yours. The figure on the right
          is what is left once all of that has settled.
        </p>
        <p>
          <strong className="text-foreground">Cash and margin are not the same thing.</strong> The
          cash line is what sits in your account after each order. The contribution line is what you
          keep once the BAS is lodged and the credits come back. A dish can look better than it is
          for a quarter if you only ever watch the bank.
        </p>
        <p>
          <strong className="text-foreground">What this does not include.</strong> Wages, rent,
          power, card fees on the platform payout, promotions and the discounted orders the
          platforms run without asking. Treat this as the ceiling on what a dish can contribute, not
          the profit.
        </p>
      </div>

      <div className="mt-12 rounded-xl border border-border/50 bg-muted/40 p-8 text-center max-w-3xl">
        <p className="text-muted-foreground mb-5">
          Figures are indicative. Your agreement with each platform governs.
        </p>
        <Link href="/contact" className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground hover:bg-primary/90">
          Talk to us <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

function Row({ label, value, total = false }: { label: string; value: string; total?: boolean }) {
  return (
    <div className={`flex justify-between gap-3 py-2 border-t border-border/60 ${total ? 'font-medium pt-3' : ''}`}>
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono tabular-nums">{value}</span>
    </div>
  );
}
