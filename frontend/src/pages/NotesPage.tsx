import { AlertTriangle, Edit3, Plus, Search, Trash2, X } from "lucide-react";
import { FormEvent, useState } from "react";
import { EmptyState } from "../components/EmptyState";
import { NoteList } from "../components/NoteList";
import { PageHeader } from "../components/PageHeader";
import type { Note, NoteDetail } from "../types";
import { formatDate, percentage } from "../utils/format";

interface NotesPageProps {
  notes: Note[];
  selectedNote: NoteDetail | null;
  searchQuery: string;
  onSearch: (query: string) => void;
  onClearSearch: () => void;
  onCreateNote: () => void;
  onEditNote: (note: Note) => void;
  onDeleteNote: (id: number) => void;
  onSelectNote: (id: number) => void;
  onSeedData: () => void;
}

export function NotesPage({
  notes,
  selectedNote,
  searchQuery,
  onSearch,
  onClearSearch,
  onCreateNote,
  onEditNote,
  onDeleteNote,
  onSelectNote,
  onSeedData
}: NotesPageProps) {
  const [query, setQuery] = useState(searchQuery);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSearch(query);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Context discovery"
        title="Organized Notes"
        description="Search by meaning, choose user categories, and let AI divide each category without mixing separate ideas."
        action={
          <button
            type="button"
            onClick={onCreateNote}
            className="focus-ring inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Create Note
          </button>
        }
      />

      {notes.length === 0 && !searchQuery ? (
        <EmptyState
          title="No notes yet. Add your first note and let AI organize everything automatically."
          description="Nexus Notes AI will ask for a category, generate tags, divide the category, and detect references as notes are added."
          actionLabel="Load sample dataset"
          onAction={onSeedData}
        />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <section>
            <form onSubmit={handleSubmit} className="surface-border mb-4 rounded-lg bg-surface/70 p-3 shadow-soft">
              <div className="flex flex-col gap-3 sm:flex-row">
                <label className="relative min-w-0 flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    className="focus-ring w-full rounded-lg border border-white/10 bg-background/80 py-2.5 pl-10 pr-4 text-sm text-text placeholder:text-muted"
                    placeholder="Search for internships, research ideas, related projects..."
                  />
                </label>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="focus-ring inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary/90"
                  >
                    Search
                  </button>
                  {searchQuery ? (
                    <button
                      type="button"
                      aria-label="Clear search"
                      title="Clear search"
                      onClick={() => {
                        setQuery("");
                        onClearSearch();
                      }}
                      className="focus-ring rounded-lg border border-white/10 p-2.5 text-muted transition hover:bg-white/10 hover:text-text"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>
              </div>
            </form>

            {notes.length === 0 ? (
              <EmptyState
                title="No semantic matches found."
                description="Try a broader natural language query or add more notes to expand the search space."
              />
            ) : (
              <NoteList notes={notes} selectedId={selectedNote?.id} onSelect={onSelectNote} />
            )}
          </section>

          <section className="surface-border min-h-[620px] rounded-lg bg-surface/70 p-5 shadow-soft">
            {selectedNote ? (
              <div className="flex h-full flex-col">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-primary/15 px-2 py-1 text-xs font-medium text-accent">
                        {selectedNote.category}
                      </span>
                      <span className="rounded-md bg-secondary/15 px-2 py-1 text-xs font-medium text-secondary">
                        {selectedNote.division}
                      </span>
                      <span className="text-xs text-muted">Updated {formatDate(selectedNote.updated_at)}</span>
                    </div>
                    <h2 className="mt-3 text-2xl font-semibold text-text">{selectedNote.title}</h2>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => onEditNote(selectedNote)}
                      aria-label="Edit note"
                      title="Edit note"
                      className="focus-ring rounded-lg border border-white/10 p-2 text-muted transition hover:bg-white/10 hover:text-text"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(selectedNote.id)}
                      aria-label="Delete note"
                      title="Delete note"
                      className="focus-ring rounded-lg border border-white/10 p-2 text-muted transition hover:bg-red-500/10 hover:text-red-200"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {selectedNote.duplicate_candidate ? (
                  <div className="mt-5 rounded-lg border border-amber-300/25 bg-amber-300/10 p-4">
                    <div className="flex gap-3">
                      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                      <div>
                        <p className="text-sm font-semibold text-amber-100">
                          This note is highly similar to another existing note.
                        </p>
                        <button
                          type="button"
                          onClick={() => onSelectNote(selectedNote.duplicate_candidate!.id)}
                          className="focus-ring mt-2 rounded-md text-left text-sm text-amber-100 underline decoration-amber-100/40 underline-offset-4"
                        >
                          {selectedNote.duplicate_candidate.title} ({percentage(selectedNote.duplicate_candidate.similarity)})
                        </button>
                      </div>
                    </div>
                  </div>
                ) : null}

                <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-slate-200">{selectedNote.content}</p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {selectedNote.tags.map((tag) => (
                    <span key={tag} className="rounded-md bg-white/5 px-2.5 py-1 text-xs font-medium text-muted">
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="mt-8 border-t border-white/10 pt-5">
                  <h3 className="text-sm font-semibold text-text">References Found</h3>
                  <div className="mt-3 grid gap-3">
                    {selectedNote.reference_notes.length ? (
                      selectedNote.reference_notes.map((note) => (
                        <button
                          key={note.id}
                          type="button"
                          onClick={() => onSelectNote(note.id)}
                          className="focus-ring rounded-lg border border-white/10 bg-background/45 p-3 text-left transition hover:bg-white/5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-accent">Context also appears in</p>
                              <p className="mt-1 truncate text-sm font-semibold text-text">{note.title}</p>
                              <p className="mt-1 text-xs text-muted">
                                {note.category} / {note.division} / {note.reason}
                              </p>
                            </div>
                            <span className="rounded-md bg-success/15 px-2 py-1 text-xs font-semibold text-success">
                              {percentage(note.similarity)}
                            </span>
                          </div>
                        </button>
                      ))
                    ) : (
                      <p className="rounded-lg bg-background/45 p-4 text-sm text-muted">
                        References will appear when matching context is found in the same category or a very strong cross-category match.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <EmptyState
                title="Select a note to inspect references."
                description="References, duplicate signals, generated tags, and AI division context appear here."
              />
            )}
          </section>
        </div>
      )}
    </div>
  );
}
