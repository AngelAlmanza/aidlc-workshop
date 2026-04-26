import { useSearchParams } from 'react-router-dom';
import PageHeader from '@/shared/components/PageHeader';
import IdeaForm from '@/features/ideas/components/IdeaForm';

export default function SubmitIdeaPage() {
  const [searchParams] = useSearchParams();
  const campaignId = searchParams.get('campaignId') ?? '';

  return (
    <section data-testid="submit-idea-page">
      <PageHeader title="Submit Idea" />
      <div className="max-w-2xl">
        <IdeaForm campaignId={campaignId} mode="create" />
      </div>
    </section>
  );
}
