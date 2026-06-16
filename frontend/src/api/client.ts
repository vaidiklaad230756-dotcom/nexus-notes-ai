import type { Category, Note, NoteDetail, NoteInput } from "../types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers
      },
      ...options
    });

    if (!response.ok) {
      throw new Error("We encountered a temporary issue while processing your notes. Please try again in a moment.");
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("We encountered a temporary issue while processing your notes. Please try again in a moment.");
  }
}

export const api = {
  getNotes(query = "") {
    const params = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : "";
    return request<Note[]>(`/notes${params}`);
  },
  getNote(id: number) {
    return request<NoteDetail>(`/notes/${id}`);
  },
  createNote(payload: NoteInput) {
    return request<NoteDetail>("/notes", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },
  updateNote(id: number, payload: NoteInput) {
    return request<NoteDetail>(`/notes/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload)
    });
  },
  deleteNote(id: number) {
    return request<{ message: string }>(`/notes/${id}`, {
      method: "DELETE"
    });
  },
  getCategories() {
    return request<Category[]>("/categories");
  },
  seedSampleData() {
    return request<{ message: string }>("/seed", {
      method: "POST"
    });
  }
};
