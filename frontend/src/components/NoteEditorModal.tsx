import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Save, X } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import type { Note, NoteInput } from "../types";

interface NoteEditorModalProps {
  open: boolean;
  mode: "create" | "edit";
  note?: Note | null;
  categoryOptions: string[];
  saving: boolean;
  onClose: () => void;
  onSubmit: (payload: NoteInput) => Promise<void>;
}

export function NoteEditorModal({ open, mode, note, categoryOptions, saving, onClose, onSubmit }: NoteEditorModalProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");

  useEffect(() => {
    if (open) {
      setTitle(note?.title ?? "");
      setCategory(note?.category ?? categoryOptions[0] ?? "");
      setContent(note?.content ?? "");
      setTags(note?.tags.join(", ") ?? "");
    }
  }, [note, open]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    await onSubmit({
      title: title.trim(),
      content: content.trim(),
      category: category.trim() || "General",
      tags: tags
        .split(",")
        .map((tag) => tag.trim().replace(/^#/, ""))
        .filter(Boolean)
    });
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/75 px-4 py-6 backdrop-blur-sm"
        >
          <motion.form
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.98 }}
            onSubmit={handleSubmit}
            className="surface-border flex max-h-[92vh] w-full max-w-2xl flex-col rounded-lg bg-surface shadow-soft"
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
              <div>
                <p className="text-xs font-semibold uppercase text-accent">
                  {mode === "create" ? "New note" : "Edit note"}
                </p>
                <h2 className="mt-1 text-lg font-semibold text-text">
                  {mode === "create" ? "Choose the category, then let AI divide it" : "Update category and context"}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                title="Close"
                className="focus-ring rounded-lg p-2 text-muted transition hover:bg-white/10 hover:text-text"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-4 overflow-y-auto px-5 py-5">
              <label className="grid gap-2">
                <span className="text-sm font-medium text-text">Title</span>
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  required
                  minLength={2}
                  maxLength={180}
                  className="focus-ring rounded-lg border border-white/10 bg-background/80 px-4 py-3 text-sm text-text placeholder:text-muted"
                  placeholder="Research synthesis, career plan, project idea..."
                />
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-medium text-text">Category</span>
                <input
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  required
                  minLength={1}
                  maxLength={80}
                  list="category-options"
                  className="focus-ring rounded-lg border border-white/10 bg-background/80 px-4 py-3 text-sm text-text placeholder:text-muted"
                  placeholder="Research, Career, Story A, Business..."
                />
                <datalist id="category-options">
                  {categoryOptions.map((option) => (
                    <option key={option} value={option} />
                  ))}
                </datalist>
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-medium text-text">Content</span>
                <textarea
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  required
                  minLength={10}
                  rows={10}
                  className="focus-ring resize-none rounded-lg border border-white/10 bg-background/80 px-4 py-3 text-sm leading-6 text-text placeholder:text-muted"
                  placeholder="Paste or write the information you want Nexus Notes AI to organize."
                />
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-medium text-text">Tags</span>
                <input
                  value={tags}
                  onChange={(event) => setTags(event.target.value)}
                  className="focus-ring rounded-lg border border-white/10 bg-background/80 px-4 py-3 text-sm text-text placeholder:text-muted"
                  placeholder="Optional, comma separated"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-white/10 px-5 py-4">
              <button
                type="button"
                onClick={onClose}
                className="focus-ring rounded-lg px-4 py-2.5 text-sm font-semibold text-muted transition hover:bg-white/10 hover:text-text"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="focus-ring inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save
              </button>
            </div>
          </motion.form>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
