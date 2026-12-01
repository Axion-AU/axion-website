import { Action, PageIntro } from '@/components/editorial';

export default function NotFound() {
  return (
    <PageIntro title="Page not found.">
      <p>This address may have changed.</p>
      <div className="action-row"><Action href="/">Go to the homepage</Action></div>
    </PageIntro>
  );
}
