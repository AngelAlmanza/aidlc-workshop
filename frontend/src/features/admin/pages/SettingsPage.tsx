import PageHeader from '@/shared/components/PageHeader';
import SettingsForm from '@/features/admin/components/SettingsForm';

export default function SettingsPage() {
  return (
    <div>
      <PageHeader title="System Settings" />
      <SettingsForm />
    </div>
  );
}
