import { useMemo } from 'react';
import PageHeader from '@/shared/components/PageHeader';
import RecognitionCard from '@/features/recognition/components/RecognitionCard';
import { useAuth } from '@/hooks/useAuth';
import { mockRecognitionEntries } from '@/mocks';

export default function RecognitionWallPage() {
  const { user } = useAuth();

  const grouped = useMemo(() => {
    const map = new Map<string, { campaignName: string; entries: typeof mockRecognitionEntries }>();
    for (const entry of mockRecognitionEntries) {
      if (!map.has(entry.campaignId)) {
        map.set(entry.campaignId, { campaignName: entry.campaignName, entries: [] });
      }
      map.get(entry.campaignId)!.entries.push(entry);
    }
    // Most recent first (by first entry's recognizedAt)
    return [...map.entries()].sort((a, b) => {
      const dateA = new Date(a[1].entries[0].recognizedAt).getTime();
      const dateB = new Date(b[1].entries[0].recognizedAt).getTime();
      return dateB - dateA;
    });
  }, []);

  return (
    <div>
      <PageHeader title="Recognition Wall" />

      {grouped.length === 0 && (
        <p className="text-gray-500 text-center py-8">No recognitions yet.</p>
      )}

      <div className="space-y-8" data-testid="recognition-wall">
        {grouped.map(([campaignId, group]) => (
          <section key={campaignId}>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">{group.campaignName}</h2>
            <div className="space-y-3">
              {group.entries.map((entry) => (
                <RecognitionCard
                  key={entry.id}
                  entry={entry}
                  isOwnIdea={user?.id === entry.submitterId}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
