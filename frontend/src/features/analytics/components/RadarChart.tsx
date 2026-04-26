import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';
import type { DimensionComparisonEntry } from '@/types';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

interface RadarChartProps {
  data: DimensionComparisonEntry[];
}

const COLORS = [
  { bg: 'rgba(59, 130, 246, 0.2)', border: 'rgba(59, 130, 246, 1)' },
  { bg: 'rgba(239, 68, 68, 0.2)', border: 'rgba(239, 68, 68, 1)' },
  { bg: 'rgba(16, 185, 129, 0.2)', border: 'rgba(16, 185, 129, 1)' },
  { bg: 'rgba(245, 158, 11, 0.2)', border: 'rgba(245, 158, 11, 1)' },
  { bg: 'rgba(139, 92, 246, 0.2)', border: 'rgba(139, 92, 246, 1)' },
];

export default function RadarChart({ data }: RadarChartProps) {
  const chartData = {
    labels: ['Feasibility', 'Impact', 'Innovation'],
    datasets: data.map((entry, idx) => {
      const color = COLORS[idx % COLORS.length];
      return {
        label: entry.title,
        data: [entry.feasibility, entry.impact, entry.innovation],
        backgroundColor: color.bg,
        borderColor: color.border,
        borderWidth: 2,
        pointBackgroundColor: color.border,
      };
    }),
  };

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    scales: {
      r: {
        min: 0,
        max: 3,
        ticks: { stepSize: 1 },
        pointLabels: { font: { size: 13 } },
      },
    },
    plugins: {
      legend: { position: 'bottom' as const },
    },
  };

  return (
    <div data-testid="analytics-radar-chart" className="bg-white rounded-lg border border-gray-200 p-4">
      <Radar data={chartData} options={options} />
    </div>
  );
}
