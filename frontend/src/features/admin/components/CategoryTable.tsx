import { useState } from 'react';
import ConfirmDialog from '@/shared/components/ConfirmDialog';
import type { Category } from '@/types';

interface CategoryTableProps {
  categories: Category[];
  onEdit: (cat: Category) => void;
  onDeactivate: (id: string) => void;
}

export default function CategoryTable({ categories, onEdit, onDeactivate }: CategoryTableProps) {
  const [deactivateId, setDeactivateId] = useState<string | null>(null);

  return (
    <>
      <div className="overflow-x-auto" data-testid="category-table">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {categories.map((cat) => (
              <tr key={cat.id} data-testid={`category-row-${cat.id}`}>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">{cat.name}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{cat.description ?? '—'}</td>
                <td className="px-4 py-3">
                  {cat.active ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                      Inactive
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => onEdit(cat)}
                      data-testid={`edit-category-${cat.id}`}
                      className="text-sm text-primary-600 hover:text-primary-800 font-medium transition-colors"
                    >
                      Edit
                    </button>
                    {cat.active && (
                      <button
                        onClick={() => setDeactivateId(cat.id)}
                        data-testid={`deactivate-category-${cat.id}`}
                        className="text-sm text-red-600 hover:text-red-800 font-medium transition-colors"
                      >
                        Deactivate
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        isOpen={deactivateId !== null}
        title="Deactivate Category"
        message="Are you sure you want to deactivate this category? It will no longer be available for new ideas."
        confirmLabel="Deactivate"
        variant="danger"
        onConfirm={() => {
          if (deactivateId) onDeactivate(deactivateId);
          setDeactivateId(null);
        }}
        onCancel={() => setDeactivateId(null)}
      />
    </>
  );
}
