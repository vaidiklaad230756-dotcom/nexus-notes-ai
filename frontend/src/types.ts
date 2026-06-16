export type ViewKey = "dashboard" | "notes" | "categories";

export interface Note {
  id: number;
  title: string;
  content: string;
  category: string;
  division: string;
  tags: string[];
  cluster_id: number | null;
  duplicate_of: number | null;
  created_at: string;
  updated_at: string;
  similarity?: number | null;
}

export interface ReferenceNote {
  id: number;
  title: string;
  category: string;
  division: string;
  tags: string[];
  similarity: number;
  reason: string;
}

export interface NoteDetail extends Note {
  reference_notes: ReferenceNote[];
  duplicate_candidate: ReferenceNote | null;
}

export interface NoteInput {
  title: string;
  content: string;
  category: string;
  tags: string[];
}

export interface Category {
  name: string;
  note_count: number;
  overview: string;
  related_topics: string[];
  divisions: Cluster[];
  note_ids: number[];
}

export interface Cluster {
  id: number;
  name: string;
  note_count: number;
  related_topics: string[];
  note_ids: number[];
}
