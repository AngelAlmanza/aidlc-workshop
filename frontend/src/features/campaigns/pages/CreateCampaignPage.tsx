import PageHeader from '@/shared/components/PageHeader';
import CampaignForm from '@/features/campaigns/components/CampaignForm';

export default function CreateCampaignPage() {
  return (
    <section data-testid="create-campaign-page">
      <PageHeader title="Create Campaign" />
      <div className="max-w-2xl">
        <CampaignForm />
      </div>
    </section>
  );
}
