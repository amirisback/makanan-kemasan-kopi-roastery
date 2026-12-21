interface TastingNotesChipProps {
  notes: string[];
  limit?: number;
  size?: "sm" | "md";
}

export function TastingNotesChip({
  notes,
  limit,
  size = "sm",
}: TastingNotesChipProps) {
  const visible = typeof limit === "number" ? notes.slice(0, limit) : notes;

  return (
    <div className="flex flex-wrap gap-1.5">
      {visible.map((note) => (
        <span
          key={note}
          className={`inline-flex items-center rounded-full border border-border bg-secondary font-medium text-secondary-foreground ${
            size === "sm" ? "px-2.5 py-0.5 text-[11px]" : "px-3 py-1 text-xs"
          }`}
        >
          {note}
        </span>
      ))}
    </div>
  );
}
