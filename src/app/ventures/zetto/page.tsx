import { EditorialSection, PageIntro } from '@/components/editorial';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata('/ventures/zetto', 'Zetto', 'A Japanese language training project from Axion Ventures.');

export default function Zetto() {
  return (
    <>
      <PageIntro label="Development project" title="Zetto">
        <p>A Japanese language training project centred on speaking practice.</p>
      </PageIntro>
      <EditorialSection title="Practise producing Japanese">
        <p>Recognising a word in a quiz and recalling it in a conversation are different skills. Zetto explores how spoken exercises can help learners build the second skill. The proposed approach adapts difficulty as learners gain confidence and introduces written characters through their components.</p>
      </EditorialSection>
    </>
  );
}
