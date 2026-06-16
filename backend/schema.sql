CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'General',
    division TEXT NOT NULL DEFAULT 'Organizing',
    tags TEXT NOT NULL DEFAULT '[]',
    embedding TEXT NOT NULL,
    cluster_id INTEGER,
    duplicate_of INTEGER,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (duplicate_of) REFERENCES notes(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_notes_category ON notes(category);
CREATE INDEX IF NOT EXISTS idx_notes_division ON notes(division);
CREATE INDEX IF NOT EXISTS idx_notes_cluster ON notes(cluster_id);
CREATE INDEX IF NOT EXISTS idx_notes_updated_at ON notes(updated_at);
