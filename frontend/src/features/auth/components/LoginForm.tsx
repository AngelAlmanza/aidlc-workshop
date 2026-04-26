import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/context/ToastContext';
import { Role } from '@/types';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function getRoleDefaultRoute(role: Role): string {
  switch (role) {
    case Role.ADMIN:
      return '/admin/users';
    case Role.PANEL_MEMBER:
      return '/evaluation';
    case Role.EMPLOYEE:
    default:
      return '/campaigns';
  }
}

export default function LoginForm() {
  const { login, user, requiresPasswordChange } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    try {
      await login(data);
    } catch {
      toast.error('Invalid credentials');
    }
  };

  // Handle navigation after successful login via effect-like check
  // Since login updates context synchronously in mock, we check after render
  if (user) {
    if (requiresPasswordChange) {
      navigate('/change-password');
    } else {
      navigate(getRoleDefaultRoute(user.role));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate data-testid="login-form">
      <div className="mb-4">
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          data-testid="login-email"
          {...register('email')}
        />
        {errors.email && (
          <p className="mt-1 text-sm text-red-600" data-testid="login-email-error">
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="mb-6">
        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          data-testid="login-password"
          {...register('password')}
        />
        {errors.password && (
          <p className="mt-1 text-sm text-red-600" data-testid="login-password-error">
            {errors.password.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
        data-testid="login-submit"
      >
        {isSubmitting ? 'Logging in...' : 'Log In'}
      </button>
    </form>
  );
}
