import { BrainCircuit, Plus } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="surface-border flex min-h-[320px] flex-col items-center justify-center rounded-lg bg-surface/50 p-8 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-primary/15 text-accent">
        <BrainCircuit className="h-7 w-7" />
      </div>
      <h2 className="mt-5 max-w-xl text-xl font-semibold text-text">{title}</h2>
      <p className="mt-2 max-w-lg text-sm leading-6 text-muted">{description}</p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="focus-ring mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
