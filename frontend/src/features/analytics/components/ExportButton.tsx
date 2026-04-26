import { HiDownload } from 'react-icons/hi';
import { useToast } from '@/context/ToastContext';

interface ExportButtonProps {
  campaignId: string;
  disabled?: boolean;
}

export default function ExportButton({ campaignId: _campaignId, disabled }: ExportButtonProps) {
  const toast = useToast();

  const handleExport = () => {
    toast.warning('Export available after API integration');
  };

  return (
    <button
      onClick={handleExport}
      disabled={disabled}
      data-testid="export-csv-btn"
      className="inline-flex items-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <HiDownload className="h-4 w-4" />
      Export CSV
    </button>
  );
}
