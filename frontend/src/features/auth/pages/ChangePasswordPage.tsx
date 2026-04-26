import ChangePasswordForm from '@/features/auth/components/ChangePasswordForm';

export default function ChangePasswordPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50" data-testid="change-password-page">
      <div className="bg-white rounded-lg shadow-md p-8 max-w-md w-full">
        <h1 className="text-2xl font-bold text-center text-gray-900 mb-2" data-testid="change-password-title">
          Change Your Password
        </h1>
        <p className="text-sm text-gray-500 text-center mb-6">
          You must change your password before continuing
        </p>
        <ChangePasswordForm />
      </div>
    </main>
  );
}
