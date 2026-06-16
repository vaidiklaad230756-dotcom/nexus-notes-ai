from __future__ import annotations

import os
import sqlite3
from datetime import datetime, timezone
from pathlib import Path


BACKEND_DIR = Path(__file__).resolve().parents[1]


def _database_path() -> Path:
    raw_url = os.getenv("DATABASE_URL", "sqlite:///./nexus_notes.db")
    if raw_url.startswith("sqlite:///"):
        raw_path = raw_url.replace("sqlite:///", "", 1)
    else:
        raw_path = raw_url

    path = Path(raw_path)
    if not path.is_absolute():
        path = BACKEND_DIR / path
    path.parent.mkdir(parents=True, exist_ok=True)
    return path


DB_PATH = _database_path()


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def get_connection() -> sqlite3.Connection:
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def init_db() -> None:
    with get_connection() as connection:
        connection.executescript(
            """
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
            CREATE INDEX IF NOT EXISTS idx_notes_cluster ON notes(cluster_id);
            CREATE INDEX IF NOT EXISTS idx_notes_updated_at ON notes(updated_at);
            """
        )
        columns = {
            row["name"]
            for row in connection.execute("PRAGMA table_info(notes)").fetchall()
        }
        if "division" not in columns:
            connection.execute("ALTER TABLE notes ADD COLUMN division TEXT NOT NULL DEFAULT 'Organizing'")
        connection.execute("CREATE INDEX IF NOT EXISTS idx_notes_division ON notes(division)")
