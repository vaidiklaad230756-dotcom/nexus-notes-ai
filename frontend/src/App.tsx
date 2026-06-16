import { AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { api } from "./api/client";
import { AppShell } from "./components/AppShell";
import { EmptyState } from "./components/EmptyState";
import { LoadingOverlay } from "./components/LoadingOverlay";
import { NoteEditorModal } from "./components/NoteEditorModal";
import { ToastProvider, useToasts } from "./hooks/useToasts";
import { CategoriesPage } from "./pages/CategoriesPage";
import { Dashboard } from "./pages/Dashboard";
import { NotesPage } from "./pages/NotesPage";
import type { Category, Note, NoteDetail, NoteInput, ViewKey } from "./types";

function NexusApp() {
  const { showToast } = useToasts();
  const [activeView, setActiveView] = useState<ViewKey>("dashboard");
  const [notes, setNotes] = useState<Note[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedNote, setSelectedNote] = useState<NoteDetail | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [busyMessage, setBusyMessage] = useState("Organizing information...");
  const [busy, setBusy] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  useEffect(() => {
    void loadWorkspace("");
  }, []);

  async function loadWorkspace(query: string, noteToSelect?: number | null) {
    setBusyMessage(query ? "Finding references..." : "Organizing information...");
    setBusy(true);
    setError("");
    try {
      const [noteResults, categoryResults] = await Promise.all([
        api.getNotes(query),
        api.getCategories()
      ]);
      setNotes(noteResults);
      setCategories(categoryResults);

      const nextSelectedId =
        noteToSelect ?? selectedNote?.id ?? (noteResults.length > 0 ? noteResults[0].id : null);
      if (nextSelectedId && noteResults.some((note) => note.id === nextSelectedId)) {
        setSelectedNote(await api.getNote(nextSelectedId));
      } else {
        setSelectedNote(null);
      }
    } catch (loadError) {
      const message =
        loadError instanceof Error
          ? loadError.message
          : "We encountered a temporary issue while processing your notes. Please try again in a moment.";
      setError(message);
      showToast(message, "error");
    } finally {
      setBusy(false);
    }
  }

  async function selectNote(id: number) {
    setBusyMessage("Finding references...");
    setBusy(true);
    try {
      const detail = await api.getNote(id);
      setSelectedNote(detail);
      setActiveView("notes");
    } catch (selectError) {
      showToast(selectError instanceof Error ? selectError.message : "Unable to open this note.", "error");
    } finally {
      setBusy(false);
    }
  }

  function openCreateModal() {
    setModalMode("create");
    setEditingNote(null);
    setModalOpen(true);
  }

  function openEditModal(note: Note) {
    setModalMode("edit");
    setEditingNote(note);
    setModalOpen(true);
  }

  async function saveNote(payload: NoteInput) {
    setSaving(true);
    setBusyMessage(modalMode === "create" ? "Analyzing category and context..." : "Refreshing AI divisions...");
    setBusy(true);
    try {
      const result =
        modalMode === "create" || !editingNote
          ? await api.createNote(payload)
          : await api.updateNote(editingNote.id, payload);
      setModalOpen(false);
      setSearchQuery("");
      setSelectedNote(result);
      setActiveView("notes");
      showToast(modalMode === "create" ? "Note saved successfully." : "AI organization completed.", "success");
      await loadWorkspace("", result.id);
      showToast("References updated.", "success");
    } catch (saveError) {
      showToast(saveError instanceof Error ? saveError.message : "Unable to save this note.", "error");
    } finally {
      setSaving(false);
      setBusy(false);
    }
  }

  async function deleteNote(id: number) {
    const confirmed = window.confirm("Delete this note from Nexus Notes AI?");
    if (!confirmed) {
      return;
    }
    setBusyMessage("Organizing information...");
    setBusy(true);
    try {
      await api.deleteNote(id);
      setSelectedNote(null);
      showToast("Note deleted successfully.", "success");
      await loadWorkspace(searchQuery, null);
    } catch (deleteError) {
      showToast(deleteError instanceof Error ? deleteError.message : "Unable to delete this note.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function searchNotes(query: string) {
    setSearchQuery(query.trim());
    await loadWorkspace(query.trim(), null);
  }

  async function clearSearch() {
    setSearchQuery("");
    await loadWorkspace("", null);
  }

  async function seedData() {
    setBusyMessage("Organizing sample dataset...");
    setBusy(true);
    try {
      const result = await api.seedSampleData();
      showToast(result.message, "success");
      await loadWorkspace("", null);
    } catch (seedError) {
      showToast(seedError instanceof Error ? seedError.message : "Unable to load sample dataset.", "error");
    } finally {
      setBusy(false);
    }
  }

  const content = error ? (
    <EmptyState
      title="We encountered a temporary issue while processing your notes. Please try again in a moment."
      description={error}
      actionLabel="Retry"
      onAction={() => void loadWorkspace(searchQuery)}
    />
  ) : activeView === "dashboard" ? (
    <Dashboard
      notes={notes}
      categories={categories}
      onCreateNote={openCreateModal}
      onSelectNote={selectNote}
      onSeedData={seedData}
    />
  ) : activeView === "notes" ? (
    <NotesPage
      notes={notes}
      selectedNote={selectedNote}
      searchQuery={searchQuery}
      onSearch={searchNotes}
      onClearSearch={clearSearch}
      onCreateNote={openCreateModal}
      onEditNote={openEditModal}
      onDeleteNote={deleteNote}
      onSelectNote={selectNote}
      onSeedData={seedData}
    />
  ) : (
    <CategoriesPage categories={categories} notes={notes} onCreateNote={openCreateModal} />
  );

  return (
    <>
      <AppShell activeView={activeView} onNavigate={setActiveView} onCreateNote={openCreateModal}>
        {content}
      </AppShell>
      <NoteEditorModal
        open={modalOpen}
        mode={modalMode}
        note={editingNote}
        categoryOptions={categories.map((category) => category.name)}
        saving={saving}
        onClose={() => setModalOpen(false)}
        onSubmit={saveNote}
      />
      <AnimatePresence>{busy ? <LoadingOverlay message={busyMessage} /> : null}</AnimatePresence>
    </>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <NexusApp />
    </ToastProvider>
  );
}
