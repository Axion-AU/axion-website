import { VentureDetail } from '@/components/venture-detail';
import { ventures } from '@/lib/ventures';
import { pageMetadata } from '@/lib/site';

const venture = ventures.find(({ slug }) => slug === 'nexus')!;
export const metadata = pageMetadata('/ventures/nexus', venture.name, venture.description);

export default function VenturePage() {
  return <VentureDetail venture={venture} />;
}
