import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { useToast } from '@/context/ToastContext';
import { mockCategories } from '@/mocks';
import type { Idea } from '@/types';

interface IdeaFormProps {
  campaignId: string;
  draft?: Idea;
  mode: 'create' | 'edit';
}

const submitSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be 200 characters or less'),
  description: z.string().min(1, 'Description is required'),
  categoryId: z.string().min(1, 'Category is required'),
  expectedImpact: z.string().min(1, 'Expected impact is required'),
  implementationApproach: z.string().optional(),
});

const draftSchema = z.object({
  title: z.string().max(200, 'Title must be 200 characters or less').optional().or(z.literal('')),
  description: z.string().optional().or(z.literal('')),
  categoryId: z.string().optional().or(z.literal('')),
  expectedImpact: z.string().optional().or(z.literal('')),
  implementationApproach: z.string().optional().or(z.literal('')),
});

type IdeaFormValues = z.infer<typeof submitSchema>;

export default function IdeaForm({ campaignId, draft, mode }: IdeaFormProps) {
  const navigate = useNavigate();
  const toast = useToast();
  const [isDraftSave, setIsDraftSave] = useState(false);
  const activeCategories = mockCategories.filter((c) => c.active);

  const {
    register,
    handleSubmit,
    control,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<IdeaFormValues>({
    resolver: zodResolver(submitSchema),
    defaultValues: {
      title: draft?.title ?? '',
      description: draft?.description ?? '',
      categoryId: draft?.categoryId ?? '',
      expectedImpact: draft?.expectedImpact ?? '',
      implementationApproach: draft?.implementationApproach ?? '',
    },
  });

  const onSubmit = async (_data: IdeaFormValues) => {
    toast.success(mode === 'edit' ? 'Idea updated successfully' : 'Idea submitted successfully');
    navigate('/ideas/my');
  };

  const onSaveDraft = async () => {
    const values = getValues();
    const result = draftSchema.safeParse(values);
    if (!result.success) {
      toast.error('Invalid draft data');
      return;
    }
    setIsDraftSave(true);
    // Simulate save
    void campaignId;
    toast.success('Draft saved successfully');
    setIsDraftSave(false);
    navigate('/ideas/my');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate data-testid="idea-form">
      <div className="mb-4">
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
          Title
        </label>
        <input
          id="title"
          type="text"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          data-testid="idea-title-input"
          {...register('title')}
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-600" data-testid="idea-title-error">{errors.title.message}</p>
        )}
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <Controller
          name="description"
          control={control}
          render={({ field }) => (
            <ReactQuill
              theme="snow"
              value={field.value}
              onChange={field.onChange}
              data-testid="idea-description-editor"
            />
          )}
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600" data-testid="idea-description-error">{errors.description.message}</p>
        )}
      </div>

      <div className="mb-4">
        <label htmlFor="categoryId" className="block text-sm font-medium text-gray-700 mb-1">
          Category
        </label>
        <select
          id="categoryId"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          data-testid="idea-category-select"
          {...register('categoryId')}
        >
          <option value="">Select a category</option>
          {activeCategories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        {errors.categoryId && (
          <p className="mt-1 text-sm text-red-600" data-testid="idea-category-error">{errors.categoryId.message}</p>
        )}
      </div>

      <div className="mb-4">
        <label htmlFor="expectedImpact" className="block text-sm font-medium text-gray-700 mb-1">
          Expected Impact
        </label>
        <textarea
          id="expectedImpact"
          rows={3}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          data-testid="idea-expected-impact"
          {...register('expectedImpact')}
        />
        {errors.expectedImpact && (
          <p className="mt-1 text-sm text-red-600" data-testid="idea-expected-impact-error">{errors.expectedImpact.message}</p>
        )}
      </div>

      <div className="mb-6">
        <label htmlFor="implementationApproach" className="block text-sm font-medium text-gray-700 mb-1">
          Implementation Approach (optional)
        </label>
        <textarea
          id="implementationApproach"
          rows={3}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          data-testid="idea-implementation-approach"
          {...register('implementationApproach')}
        />
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onSaveDraft}
          disabled={isDraftSave}
          className="flex-1 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          data-testid="idea-save-draft"
        >
          {isDraftSave ? 'Saving...' : 'Save Draft'}
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          data-testid="idea-submit"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Idea'}
        </button>
      </div>
    </form>
  );
}
