import {
  formatIndonesianDate,
  getFreshnessInfo,
  type RoastBatch,
} from "@/lib/roastery";

interface RoastBatchBadgeProps {
  batch: RoastBatch;
  compact?: boolean;
  showStock?: boolean;
}

export function RoastBatchBadge({
  batch,
  compact = false,
  showStock = true,
}: RoastBatchBadgeProps) {
  const freshness = getFreshnessInfo(batch.roastedAt);
  const lowStock = batch.stockRemaining > 0 && batch.stockRemaining <= 10;

  const toneClasses =
    freshness.tone === "fresh"
      ? "bg-fresh-soft text-fresh-foreground border-fresh/25"
      : freshness.tone === "peak"
        ? "bg-warning-soft text-warning border-warning/25"
        : "bg-secondary text-secondary-foreground border-border";

  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${toneClasses}`}
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 2c2 4 6 6 6 11a6 6 0 1 1-12 0c0-3 1.5-5 3-7 0 2 1.5 3 3 3 0-3 0-5 0-7Z" />
        </svg>
        <span>{freshness.label}</span>
      </span>
    );
  }

  const stockRatio =
    batch.stockTotal > 0
      ? Math.max(
          4,
          Math.min(100, Math.round((batch.stockRemaining / batch.stockTotal) * 100))
        )
      : 0;

  return (
    <div className="rounded-xl border border-border bg-surface-elevated p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${toneClasses}`}
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 2c2 4 6 6 6 11a6 6 0 1 1-12 0c0-3 1.5-5 3-7 0 2 1.5 3 3 3 0-3 0-5 0-7Z" />
          </svg>
          <span>{freshness.label}</span>
        </span>
        <span className="font-mono text-xs font-medium text-muted-foreground">
          Batch {batch.code}
        </span>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>Tanggal sangrai: {formatIndonesianDate(batch.roastedAt)}</span>
        {showStock && (
          <span
            className={
              lowStock ? "font-semibold text-destructive" : "font-medium text-foreground"
            }
          >
            {batch.stockRemaining > 0
              ? `Sisa ${batch.stockRemaining} pack dari ${batch.stockTotal}`
              : "Stok batch habis"}
          </span>
        )}
      </div>

      {showStock && (
        <div
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-border"
          role="progressbar"
          aria-valuenow={batch.stockRemaining}
          aria-valuemin={0}
          aria-valuemax={batch.stockTotal}
          aria-label="Sisa stok batch sangrai"
        >
          <div
            className={`h-full rounded-full ${lowStock ? "bg-destructive" : "bg-fresh"}`}
            style={{ width: `${stockRatio}%` }}
          />
        </div>
      )}
    </div>
  );
}
