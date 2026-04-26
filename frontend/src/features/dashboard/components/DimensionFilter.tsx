interface DimensionFilterProps {
  value: string;
  onChange: (dim: string) => void;
}

const dimensions = [
  { value: 'composite', label: 'Composite' },
  { value: 'feasibility', label: 'Feasibility' },
  { value: 'impact', label: 'Impact' },
  { value: 'innovation', label: 'Innovation' },
];

export default function DimensionFilter({ value, onChange }: DimensionFilterProps) {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="dimension-filter" className="text-sm text-gray-600">
        Sort by:
      </label>
      <select
        id="dimension-filter"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        data-testid="dimension-filter"
        className="rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
      >
        {dimensions.map((dim) => (
          <option key={dim.value} value={dim.value}>
            {dim.label}
          </option>
        ))}
      </select>
    </div>
  );
}
