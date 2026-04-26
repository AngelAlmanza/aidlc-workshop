import { useState } from 'react';
import PageHeader from '@/shared/components/PageHeader';
import CategoryTable from '@/features/admin/components/CategoryTable';
import CategoryForm from '@/features/admin/components/CategoryForm';
import { mockCategories } from '@/mocks';
import { useToast } from '@/context/ToastContext';
import type { Category, CreateCategoryDto, UpdateCategoryDto } from '@/types';

export default function CategoryManagementPage() {
  const toast = useToast();
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editCategory, setEditCategory] = useState<Category | undefined>(undefined);

  const handleCreate = () => {
    setEditCategory(undefined);
    setShowCategoryForm(true);
  };

  const handleEdit = (cat: Category) => {
    setEditCategory(cat);
    setShowCategoryForm(true);
  };

  const handleSubmit = (_dto: CreateCategoryDto | UpdateCategoryDto) => {
    toast.success(editCategory ? 'Category updated (mock)' : 'Category created (mock)');
  };

  const handleDeactivate = (_id: string) => {
    toast.success('Category deactivated (mock)');
  };

  return (
    <div>
      <PageHeader
        title="Category Management"
        actions={
          <button
            onClick={handleCreate}
            data-testid="create-category-btn"
            className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors"
          >
            Create Category
          </button>
        }
      />

      <CategoryTable
        categories={mockCategories}
        onEdit={handleEdit}
        onDeactivate={handleDeactivate}
      />

      <CategoryForm
        isOpen={showCategoryForm}
        category={editCategory}
        onClose={() => setShowCategoryForm(false)}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
