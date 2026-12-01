import { VentureDetail } from '@/components/venture-detail';
import { ventures } from '@/lib/ventures';
import { pageMetadata } from '@/lib/site';

const venture = ventures.find(({ slug }) => slug === 'munchrun')!;
export const metadata = pageMetadata('/ventures/munchrun', venture.name, venture.description);

export default function VenturePage() {
  return <VentureDetail venture={venture} />;
}
