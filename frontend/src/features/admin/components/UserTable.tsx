import { useState } from 'react';
import clsx from 'clsx';
import ConfirmDialog from '@/shared/components/ConfirmDialog';
import { Role } from '@/types';
import type { User } from '@/types';

interface UserTableProps {
  users: User[];
  onChangeRole: (id: string, role: Role) => void;
  onDeactivate: (id: string) => void;
}

export default function UserTable({ users, onChangeRole, onDeactivate }: UserTableProps) {
  const [confirmAction, setConfirmAction] = useState<{
    type: 'role' | 'deactivate';
    userId: string;
    newRole?: Role;
  } | null>(null);

  const handleRoleChange = (userId: string, newRole: Role) => {
    setConfirmAction({ type: 'role', userId, newRole });
  };

  const handleDeactivate = (userId: string) => {
    setConfirmAction({ type: 'deactivate', userId });
  };

  const handleConfirm = () => {
    if (!confirmAction) return;
    if (confirmAction.type === 'role' && confirmAction.newRole) {
      onChangeRole(confirmAction.userId, confirmAction.newRole);
    } else if (confirmAction.type === 'deactivate') {
      onDeactivate(confirmAction.userId);
    }
    setConfirmAction(null);
  };

  return (
    <>
      <div className="overflow-x-auto" data-testid="user-table">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {users.map((user) => (
              <tr
                key={user.id}
                data-testid={`user-row-${user.id}`}
                className={clsx(!user.active && 'bg-gray-50 opacity-60')}
              >
                <td className="px-4 py-3 text-sm font-medium text-gray-900">{user.name}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{user.email}</td>
                <td className="px-4 py-3">
                  <select
                    value={user.role}
                    onChange={(e) => handleRoleChange(user.id, e.target.value as Role)}
                    disabled={!user.active}
                    data-testid={`role-select-${user.id}`}
                    className="rounded-md border border-gray-300 px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 disabled:opacity-50"
                  >
                    {Object.values(Role).map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  {user.active ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                      Deactivated
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {user.active && (
                    <button
                      onClick={() => handleDeactivate(user.id)}
                      data-testid={`deactivate-user-${user.id}`}
                      className="text-sm text-red-600 hover:text-red-800 font-medium transition-colors"
                    >
                      Deactivate
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        isOpen={confirmAction !== null}
        title={confirmAction?.type === 'role' ? 'Change Role' : 'Deactivate User'}
        message={
          confirmAction?.type === 'role'
            ? `Are you sure you want to change this user's role to ${confirmAction.newRole}?`
            : 'Are you sure you want to deactivate this user? They will lose access to the system.'
        }
        confirmLabel={confirmAction?.type === 'role' ? 'Change Role' : 'Deactivate'}
        variant={confirmAction?.type === 'deactivate' ? 'danger' : 'default'}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </>
  );
}
