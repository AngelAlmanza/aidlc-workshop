import { useState } from 'react';
import PageHeader from '@/shared/components/PageHeader';
import Pagination from '@/shared/components/Pagination';
import UserTable from '@/features/admin/components/UserTable';
import UserForm from '@/features/admin/components/UserForm';
import { mockUsers } from '@/mocks';
import { useToast } from '@/context/ToastContext';
import type { CreateUserDto } from '@/types';
import type { Role } from '@/types';

export default function UserManagementPage() {
  const toast = useToast();
  const [showUserForm, setShowUserForm] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const handleRegister = (_dto: CreateUserDto) => {
    toast.success('User registered successfully (mock)');
  };

  const handleChangeRole = (_id: string, _role: Role) => {
    toast.success('Role changed successfully (mock)');
  };

  const handleDeactivate = (_id: string) => {
    toast.success('User deactivated successfully (mock)');
  };

  return (
    <div>
      <PageHeader
        title="User Management"
        actions={
          <button
            onClick={() => setShowUserForm(true)}
            data-testid="register-user-btn"
            className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors"
          >
            Register User
          </button>
        }
      />

      <UserTable
        users={mockUsers}
        onChangeRole={handleChangeRole}
        onDeactivate={handleDeactivate}
      />

      <div className="mt-4">
        <Pagination
          currentPage={page}
          totalPages={1}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      <UserForm
        isOpen={showUserForm}
        onClose={() => setShowUserForm(false)}
        onSubmit={handleRegister}
      />
    </div>
  );
}
