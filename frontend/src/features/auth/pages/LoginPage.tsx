import LoginForm from '@/features/auth/components/LoginForm';

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50" data-testid="login-page">
      <div className="bg-white rounded-lg shadow-md p-8 max-w-md w-full">
        <h1 className="text-2xl font-bold text-center text-gray-900 mb-6" data-testid="login-title">
          Ideation Portal
        </h1>
        <LoginForm />
      </div>
    </main>
  );
}
