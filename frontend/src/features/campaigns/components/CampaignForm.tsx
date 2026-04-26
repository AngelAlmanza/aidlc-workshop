import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/context/ToastContext';
import { mockCategories } from '@/mocks';

const campaignSchema = z
  .object({
    name: z.string().min(1, 'Name is required').max(200, 'Name must be 200 characters or less'),
    description: z.string().min(1, 'Description is required'),
    activeStartDate: z.string().min(1, 'Active start date is required'),
    evaluationStartDate: z.string().min(1, 'Evaluation start date is required'),
    closedDate: z.string().min(1, 'Closed date is required'),
    categoryIds: z.array(z.string()).min(1, 'Select at least one category'),
  })
  .refine(
    (data) => new Date(data.activeStartDate) < new Date(data.evaluationStartDate),
    { message: 'Active start date must be before evaluation start date', path: ['evaluationStartDate'] },
  )
  .refine(
    (data) => new Date(data.evaluationStartDate) < new Date(data.closedDate),
    { message: 'Evaluation start date must be before closed date', path: ['closedDate'] },
  );

type CampaignFormValues = z.infer<typeof campaignSchema>;

export default function CampaignForm() {
  const navigate = useNavigate();
  const toast = useToast();
  const activeCategories = mockCategories.filter((c) => c.active);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CampaignFormValues>({
    resolver: zodResolver(campaignSchema),
    defaultValues: { categoryIds: [] },
  });

  const onSubmit = async (_data: CampaignFormValues) => {
    toast.success('Campaign created successfully');
    navigate('/campaigns');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate data-testid="campaign-form">
      <div className="mb-4">
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
          Campaign Name
        </label>
        <input
          id="name"
          type="text"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          data-testid="campaign-name-input"
          {...register('name')}
        />
        {errors.name && (
          <p className="mt-1 text-sm text-red-600" data-testid="campaign-name-error">{errors.name.message}</p>
        )}
      </div>

      <div className="mb-4">
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          id="description"
          rows={4}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          data-testid="campaign-description-input"
          {...register('description')}
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600" data-testid="campaign-description-error">{errors.description.message}</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div>
          <label htmlFor="activeStartDate" className="block text-sm font-medium text-gray-700 mb-1">
            Active Start Date
          </label>
          <input
            id="activeStartDate"
            type="datetime-local"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            data-testid="campaign-active-start-date"
            {...register('activeStartDate')}
          />
          {errors.activeStartDate && (
            <p className="mt-1 text-sm text-red-600" data-testid="campaign-active-start-date-error">{errors.activeStartDate.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="evaluationStartDate" className="block text-sm font-medium text-gray-700 mb-1">
            Evaluation Start Date
          </label>
          <input
            id="evaluationStartDate"
            type="datetime-local"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            data-testid="campaign-evaluation-start-date"
            {...register('evaluationStartDate')}
          />
          {errors.evaluationStartDate && (
            <p className="mt-1 text-sm text-red-600" data-testid="campaign-evaluation-start-date-error">{errors.evaluationStartDate.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="closedDate" className="block text-sm font-medium text-gray-700 mb-1">
            Closed Date
          </label>
          <input
            id="closedDate"
            type="datetime-local"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            data-testid="campaign-closed-date"
            {...register('closedDate')}
          />
          {errors.closedDate && (
            <p className="mt-1 text-sm text-red-600" data-testid="campaign-closed-date-error">{errors.closedDate.message}</p>
          )}
        </div>
      </div>

      <fieldset className="mb-6">
        <legend className="block text-sm font-medium text-gray-700 mb-2">Categories</legend>
        <div className="space-y-2">
          {activeCategories.map((cat) => (
            <label key={cat.id} className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                value={cat.id}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                data-testid={`campaign-category-${cat.id}`}
                {...register('categoryIds')}
              />
              {cat.name}
            </label>
          ))}
        </div>
        {errors.categoryIds && (
          <p className="mt-1 text-sm text-red-600" data-testid="campaign-categories-error">{errors.categoryIds.message}</p>
        )}
      </fieldset>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
        data-testid="campaign-submit"
      >
        {isSubmitting ? 'Creating...' : 'Create Campaign'}
      </button>
    </form>
  );
}
