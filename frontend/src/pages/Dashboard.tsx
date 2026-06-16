import { BookOpenText, BrainCircuit, Layers3, Plus, Sparkles, Tags } from "lucide-react";
import { EmptyState } from "../components/EmptyState";
import { PageHeader } from "../components/PageHeader";
import { StatCard } from "../components/StatCard";
import type { Category, Note } from "../types";
import { formatDate } from "../utils/format";

interface DashboardProps {
  notes: Note[];
  categories: Category[];
  onCreateNote: () => void;
  onSelectNote: (id: number) => void;
  onSeedData: () => void;
}

export function Dashboard({ notes, categories, onCreateNote, onSelectNote, onSeedData }: DashboardProps) {
  const duplicateCount = notes.filter((note) => note.duplicate_of !== null).length;
  const divisionCount = new Set(notes.map((note) => `${note.category}:${note.division}`)).size;
  const recentNotes = notes.slice(0, 5);

  return (
    <div>
      <PageHeader
        eyebrow="Workspace intelligence"
        title="AI-organized knowledge hub"
        description="User categories stay named by you. Nexus Notes AI divides notes inside those categories and flags useful references across matching context."
        action={
          <button
            type="button"
            onClick={onCreateNote}
            className="focus-ring inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Add Note
          </button>
        }
      />

      {notes.length === 0 ? (
        <EmptyState
          title="No notes yet. Add your first note and let AI organize everything automatically."
          description="Start from a blank workspace or load the sample dataset to explore user categories, AI divisions, duplicate detection, and context references."
          actionLabel="Load sample dataset"
          onAction={onSeedData}
        />
      ) : (
        <div className="grid gap-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Notes"
              value={notes.length}
              helper="Indexed for semantic discovery"
              icon={BrainCircuit}
              tone="primary"
            />
            <StatCard
              label="Categories"
              value={categories.length}
              helper="Named by you"
              icon={Layers3}
              tone="secondary"
            />
            <StatCard
              label="AI Divisions"
              value={divisionCount}
              helper="Organized within categories"
              icon={Tags}
              tone="accent"
            />
            <StatCard
              label="Duplicate Signals"
              value={duplicateCount}
              helper="Highly similar notes flagged"
              icon={BookOpenText}
              tone="success"
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <section className="surface-border rounded-lg bg-surface/70 p-5 shadow-soft">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-text">Recent Notes</h2>
                  <p className="mt-1 text-sm text-muted">Recently organized information in your workspace.</p>
                </div>
                <Sparkles className="h-5 w-5 text-accent" />
              </div>
              <div className="mt-5 grid gap-3">
                {recentNotes.map((note) => (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => onSelectNote(note.id)}
                    className="focus-ring flex items-start justify-between gap-4 rounded-lg border border-white/10 bg-background/45 p-4 text-left transition hover:bg-white/5"
                  >
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-text">{note.title}</h3>
                      <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted">{note.content}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <span className="rounded-md bg-primary/15 px-2 py-1 text-xs font-medium text-accent">
                          {note.category}
                        </span>
                        <span className="rounded-md bg-secondary/15 px-2 py-1 text-xs font-medium text-secondary">
                          {note.division}
                        </span>
                        {note.tags.slice(0, 2).map((tag) => (
                          <span key={tag} className="rounded-md bg-white/5 px-2 py-1 text-xs text-muted">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <span className="shrink-0 text-xs text-muted">{formatDate(note.updated_at)}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="surface-border rounded-lg bg-surface/70 p-5 shadow-soft">
              <h2 className="text-lg font-semibold text-text">AI Divisions</h2>
              <p className="mt-1 text-sm text-muted">Current organization inside your categories.</p>

              <div className="mt-5 rounded-lg border border-accent/25 bg-accent/10 p-4">
                <p className="text-sm font-semibold text-accent">Most Active Category</p>
                <h3 className="mt-2 text-xl font-semibold text-text">{categories[0]?.name ?? "General"}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  {categories[0]
                    ? `${categories[0].note_count} notes with ${categories[0].divisions.length} AI divisions.`
                    : "Add more notes to create richer divisions."}
                </p>
              </div>

              <div className="mt-5 grid gap-3">
                {categories.slice(0, 4).map((category) => (
                  <div key={category.name} className="rounded-lg bg-background/45 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="truncate text-sm font-medium text-text">{category.name}</span>
                      <span className="text-sm text-muted">{category.note_count}</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${Math.max(10, (category.note_count / notes.length) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
