import { motion } from "framer-motion";
import { AlertTriangle, ChevronRight } from "lucide-react";
import type { Note } from "../types";
import { formatDate } from "../utils/format";

interface NoteListProps {
  notes: Note[];
  selectedId?: number | null;
  onSelect: (id: number) => void;
}

export function NoteList({ notes, selectedId, onSelect }: NoteListProps) {
  return (
    <div className="grid gap-3">
      {notes.map((note, index) => {
        const active = note.id === selectedId;
        return (
          <motion.button
            key={note.id}
            type="button"
            onClick={() => onSelect(note.id)}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.025 }}
            className={`focus-ring surface-border rounded-lg p-4 text-left transition ${
              active ? "bg-white/10" : "bg-surface/60 hover:bg-surface"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="truncate text-sm font-semibold text-text">{note.title}</h3>
                  {note.duplicate_of ? <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" /> : null}
                </div>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">{note.content}</p>
              </div>
              <ChevronRight className={active ? "h-4 w-4 shrink-0 text-accent" : "h-4 w-4 shrink-0 text-muted"} />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-primary/15 px-2 py-1 text-xs font-medium text-accent">
                {note.category}
              </span>
              <span className="rounded-md bg-secondary/15 px-2 py-1 text-xs font-medium text-secondary">
                {note.division}
              </span>
              {note.similarity ? (
                <span className="rounded-md bg-success/15 px-2 py-1 text-xs font-medium text-success">
                  {Math.round(note.similarity * 100)}% match
                </span>
              ) : null}
              <span className="text-xs text-muted">{formatDate(note.updated_at)}</span>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
