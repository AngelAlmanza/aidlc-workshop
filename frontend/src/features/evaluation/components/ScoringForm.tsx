import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import clsx from 'clsx';
import { ScoreCategory } from '@/types';
import type { CreateEvaluationDto } from '@/types';

interface ScoringFormProps {
  ideaId: string;
  onSubmit: (dto: CreateEvaluationDto) => void;
}

const scoringSchema = z.object({
  feasibility: z.nativeEnum(ScoreCategory, { required_error: 'Feasibility score is required' }),
  impact: z.nativeEnum(ScoreCategory, { required_error: 'Impact score is required' }),
  innovation: z.nativeEnum(ScoreCategory, { required_error: 'Innovation score is required' }),
  comment: z.string().max(1000, 'Comment must be 1000 characters or less').optional(),
});

type ScoringFormData = z.infer<typeof scoringSchema>;

const scoreOptions: { value: ScoreCategory; label: string; color: string }[] = [
  { value: ScoreCategory.LOW, label: 'Low', color: 'text-red-600 border-red-300 bg-red-50 peer-checked:ring-red-500 peer-checked:border-red-500' },
  { value: ScoreCategory.MEDIUM, label: 'Medium', color: 'text-yellow-600 border-yellow-300 bg-yellow-50 peer-checked:ring-yellow-500 peer-checked:border-yellow-500' },
  { value: ScoreCategory.HIGH, label: 'High', color: 'text-green-600 border-green-300 bg-green-50 peer-checked:ring-green-500 peer-checked:border-green-500' },
];

const dimensions: { name: 'feasibility' | 'impact' | 'innovation'; label: string }[] = [
  { name: 'feasibility', label: 'Feasibility' },
  { name: 'impact', label: 'Impact' },
  { name: 'innovation', label: 'Innovation' },
];

export default function ScoringForm({ ideaId, onSubmit }: ScoringFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ScoringFormData>({
    resolver: zodResolver(scoringSchema),
  });

  const commentValue = watch('comment') ?? '';
  const feasibility = watch('feasibility');
  const impact = watch('impact');
  const innovation = watch('innovation');
  const allScoresSelected = !!feasibility && !!impact && !!innovation;

  const onFormSubmit = (data: ScoringFormData) => {
    onSubmit({
      ideaId,
      feasibility: data.feasibility,
      impact: data.impact,
      innovation: data.innovation,
      comment: data.comment || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} data-testid="scoring-form" className="space-y-6">
      {dimensions.map((dim) => (
        <fieldset key={dim.name}>
          <legend className="text-sm font-medium text-gray-700 mb-2">{dim.label}</legend>
          <div className="flex gap-3">
            {scoreOptions.map((option) => (
              <label
                key={`${dim.name}-${option.value}`}
                className="relative flex-1 cursor-pointer"
              >
                <input
                  type="radio"
                  value={option.value}
                  {...register(dim.name)}
                  data-testid={`score-${dim.name}-${option.value.toLowerCase()}`}
                  className="peer sr-only"
                />
                <div
                  className={clsx(
                    'flex items-center justify-center rounded-lg border-2 px-4 py-3 text-sm font-medium transition-all peer-checked:ring-2',
                    option.color,
                  )}
                >
                  <span
                    className={clsx(
                      'mr-2 inline-block h-2.5 w-2.5 rounded-full',
                      option.value === ScoreCategory.LOW && 'bg-red-500',
                      option.value === ScoreCategory.MEDIUM && 'bg-yellow-500',
                      option.value === ScoreCategory.HIGH && 'bg-green-500',
                    )}
                  />
                  {option.label}
                </div>
              </label>
            ))}
          </div>
          {errors[dim.name] && (
            <p className="mt-1 text-sm text-red-600">{errors[dim.name]?.message}</p>
          )}
        </fieldset>
      ))}

      <div>
        <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-1">
          Comment <span className="text-gray-400">(optional)</span>
        </label>
        <textarea
          id="comment"
          rows={4}
          {...register('comment')}
          data-testid="scoring-comment"
          placeholder="Share your thoughts on this idea..."
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        />
        <div className="flex justify-between mt-1">
          {errors.comment && (
            <p className="text-sm text-red-600">{errors.comment.message}</p>
          )}
          <p className="text-xs text-gray-400 ml-auto" data-testid="comment-counter">
            {commentValue.length} / 1000
          </p>
        </div>
      </div>

      <button
        type="submit"
        disabled={!allScoresSelected}
        data-testid="scoring-submit"
        className="w-full rounded-md bg-primary-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Submit Evaluation
      </button>
    </form>
  );
}
