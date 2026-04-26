import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import type { DashboardIdeaEntry } from '@/types';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

interface CompositeScoreChartProps {
  data: DashboardIdeaEntry[];
}

export default function CompositeScoreChart({ data }: CompositeScoreChartProps) {
  const sorted = [...data].sort((a, b) => b.compositeScore - a.compositeScore);

  const chartData = {
    labels: sorted.map((d) => d.title),
    datasets: [
      {
        label: 'Composite Score',
        data: sorted.map((d) => d.compositeScore),
        backgroundColor: 'rgba(59, 130, 246, 0.7)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  };

  const options = {
    indexAxis: 'y' as const,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx: { parsed: { x: number | null } }) => `Score: ${(ctx.parsed.x ?? 0).toFixed(2)}`,
        },
      },
    },
    scales: {
      x: { min: 0, max: 3, title: { display: true, text: 'Composite Score' } },
      y: { ticks: { font: { size: 12 } } },
    },
  };

  return (
    <div data-testid="composite-score-chart" className="bg-white rounded-lg border border-gray-200 p-4" style={{ height: Math.max(200, sorted.length * 50) }}>
      <Bar data={chartData} options={options} />
    </div>
  );
}
