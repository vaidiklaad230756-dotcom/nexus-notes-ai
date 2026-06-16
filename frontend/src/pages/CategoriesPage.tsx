import { Layers3 } from "lucide-react";
import { EmptyState } from "../components/EmptyState";
import { PageHeader } from "../components/PageHeader";
import type { Category, Note } from "../types";

interface CategoriesPageProps {
  categories: Category[];
  notes: Note[];
  onCreateNote: () => void;
}

export function CategoriesPage({ categories, notes, onCreateNote }: CategoriesPageProps) {
  return (
    <div>
      <PageHeader
        eyebrow="User taxonomy"
        title="Categories"
        description="Categories are named by you. Nexus Notes AI organizes each category into focused divisions."
      />

      {categories.length === 0 ? (
        <EmptyState
          title="No categories yet."
          description="Add a note and choose a category; AI divisions will appear inside it automatically."
          actionLabel="Create Note"
          onAction={onCreateNote}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <section key={category.name} className="surface-border rounded-lg bg-surface/70 p-5 shadow-soft">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-semibold text-text">{category.name}</h2>
                  <p className="mt-2 text-sm leading-6 text-muted">{category.overview}</p>
                </div>
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-secondary/15 text-secondary">
                  <Layers3 className="h-5 w-5" />
                </div>
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>{category.note_count} notes</span>
                  <span>{Math.round((category.note_count / Math.max(notes.length, 1)) * 100)}%</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-secondary"
                    style={{ width: `${Math.max(8, (category.note_count / Math.max(notes.length, 1)) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {category.related_topics.map((topic) => (
                  <span key={topic} className="rounded-md bg-white/5 px-2.5 py-1 text-xs font-medium text-muted">
                    {topic}
                  </span>
                ))}
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="text-sm font-semibold text-text">AI Divisions</p>
                <div className="mt-3 grid gap-2">
                  {category.divisions.map((division) => (
                    <div key={division.id} className="rounded-lg bg-background/45 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="truncate text-sm font-medium text-text">{division.name}</span>
                        <span className="text-xs text-muted">{division.note_count} notes</span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {division.related_topics.slice(0, 3).map((topic) => (
                          <span key={topic} className="rounded-md bg-secondary/15 px-2 py-1 text-xs text-secondary">
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
