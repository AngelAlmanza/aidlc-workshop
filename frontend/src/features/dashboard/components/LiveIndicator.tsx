interface LiveIndicatorProps {
  lastUpdated?: string;
}

export default function LiveIndicator({ lastUpdated }: LiveIndicatorProps) {
  const timestamp =
    lastUpdated ?? new Date().toLocaleTimeString('en-US', { hour12: false });

  return (
    <div className="flex items-center gap-2 text-sm text-gray-600" data-testid="live-indicator">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
      </span>
      <span className="font-medium">Live</span>
      <span className="text-gray-400">{timestamp}</span>
    </div>
  );
}
