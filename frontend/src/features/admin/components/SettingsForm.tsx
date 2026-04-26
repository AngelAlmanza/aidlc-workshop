import { useState } from 'react';
import ConfirmDialog from '@/shared/components/ConfirmDialog';
import { useToast } from '@/context/ToastContext';

export default function SettingsForm() {
  const toast = useToast();
  const [fileUploadSizeLimit, setFileUploadSizeLimit] = useState(10);
  const [sessionTimeout, setSessionTimeout] = useState(480);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSave = () => {
    setShowConfirm(false);
    toast.success('Settings saved successfully');
  };

  return (
    <>
      <div data-testid="settings-form" className="bg-white rounded-lg border border-gray-200 p-6 space-y-6">
        <div>
          <label htmlFor="file-upload-limit" className="block text-sm font-medium text-gray-700 mb-1">
            File Upload Size Limit (MB)
          </label>
          <input
            id="file-upload-limit"
            type="number"
            min={1}
            max={100}
            value={fileUploadSizeLimit}
            onChange={(e) => setFileUploadSizeLimit(Number(e.target.value))}
            data-testid="settings-file-upload-limit"
            className="w-48 rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div>
          <label htmlFor="session-timeout" className="block text-sm font-medium text-gray-700 mb-1">
            Session Timeout (minutes)
          </label>
          <input
            id="session-timeout"
            type="number"
            min={1}
            max={1440}
            value={sessionTimeout}
            onChange={(e) => setSessionTimeout(Number(e.target.value))}
            data-testid="settings-session-timeout"
            className="w-48 rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div>
          <p className="text-sm font-medium text-gray-700 mb-1">System Health</p>
          <span
            data-testid="settings-health-status"
            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700"
          >
            Healthy
          </span>
        </div>

        <div className="pt-2">
          <button
            onClick={() => setShowConfirm(true)}
            data-testid="settings-save-btn"
            className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors"
          >
            Save Settings
          </button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={showConfirm}
        title="Save Settings"
        message="Are you sure you want to save these settings?"
        confirmLabel="Save"
        onConfirm={handleSave}
        onCancel={() => setShowConfirm(false)}
      />
    </>
  );
}
