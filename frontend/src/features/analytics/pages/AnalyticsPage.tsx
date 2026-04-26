import { useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import PageHeader from '@/shared/components/PageHeader';
import BarChart from '@/features/analytics/components/BarChart';
import RadarChart from '@/features/analytics/components/RadarChart';
import EvaluatorBreakdownTable from '@/features/analytics/components/EvaluatorBreakdownTable';
import ExportButton from '@/features/analytics/components/ExportButton';
import { mockAnalyticsData, mockCampaigns } from '@/mocks';
import { CampaignPhase } from '@/types';

export default function AnalyticsPage() {
  const { campaignId: paramCampaignId } = useParams<{ campaignId: string }>();

  const eligibleCampaigns = mockCampaigns.filter(
    (c) => c.phase === CampaignPhase.EVALUATION || c.phase === CampaignPhase.CLOSED,
  );

  const [selectedCampaignId, setSelectedCampaignId] = useState(
    paramCampaignId ?? eligibleCampaigns[0]?.id ?? '',
  );
  const [selectedIdeas, setSelectedIdeas] = useState<Set<string>>(new Set());
  const [drilldownIdeaId, setDrilldownIdeaId] = useState<string | null>(null);

  const data = mockAnalyticsData[selectedCampaignId];

  const radarData = useMemo(() => {
    if (!data) return [];
    if (selectedIdeas.size === 0) return data.dimensionComparison;
    return data.dimensionComparison.filter((d) => selectedIdeas.has(d.ideaId));
  }, [data, selectedIdeas]);

  const drilldownIdea = data?.topIdeas.find((i) => i.ideaId === drilldownIdeaId);
  const breakdownData = data?.evaluatorBreakdown ?? [];

  const toggleIdea = (ideaId: string) => {
    setSelectedIdeas((prev) => {
      const next = new Set(prev);
      if (next.has(ideaId)) {
        next.delete(ideaId);
      } else {
        next.add(ideaId);
      }
      return next;
    });
  };

  return (
    <div>
      <PageHeader
        title="Analytics"
        actions={<ExportButton campaignId={selectedCampaignId} disabled={!data} />}
      />

      {/* Campaign selector */}
      <div className="mb-6">
        <label htmlFor="campaign-select" className="block text-sm font-medium text-gray-700 mb-1">
          Campaign
        </label>
        <select
          id="campaign-select"
          value={selectedCampaignId}
          onChange={(e) => {
            setSelectedCampaignId(e.target.value);
            setSelectedIdeas(new Set());
            setDrilldownIdeaId(null);
          }}
          data-testid="analytics-campaign-select"
          className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          {eligibleCampaigns.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.phase})
            </option>
          ))}
        </select>
      </div>

      {!data ? (
        <p className="text-gray-500 text-center py-8">No analytics data available for this campaign.</p>
      ) : (
        <div className="space-y-6">
          {/* Bar Chart */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Composite Scores</h2>
            <BarChart data={data.topIdeas} />
          </section>

          {/* Radar Chart with idea selection */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Dimension Comparison</h2>
            <div className="flex flex-wrap gap-3 mb-4">
              {data.dimensionComparison.map((entry) => (
                <label
                  key={entry.ideaId}
                  className="inline-flex items-center gap-2 text-sm cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedIdeas.has(entry.ideaId)}
                    onChange={() => toggleIdea(entry.ideaId)}
                    data-testid={`radar-select-${entry.ideaId}`}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  {entry.title}
                </label>
              ))}
            </div>
            <RadarChart data={radarData} />
          </section>

          {/* Drilldown selector + Evaluator Breakdown */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Evaluator Breakdown</h2>
            <div className="mb-4">
              <label htmlFor="drilldown-select" className="block text-sm font-medium text-gray-700 mb-1">
                Select idea for breakdown
              </label>
              <select
                id="drilldown-select"
                value={drilldownIdeaId ?? ''}
                onChange={(e) => setDrilldownIdeaId(e.target.value || null)}
                data-testid="drilldown-select"
                className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select an idea...</option>
                {data.topIdeas.map((idea) => (
                  <option key={idea.ideaId} value={idea.ideaId}>
                    {idea.title}
                  </option>
                ))}
              </select>
            </div>
            {drilldownIdea && (
              <EvaluatorBreakdownTable
                data={breakdownData}
                ideaTitle={drilldownIdea.title}
              />
            )}
          </section>
        </div>
      )}
    </div>
  );
}
