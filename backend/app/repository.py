from __future__ import annotations

import json
from typing import Any, Optional

from app.database import get_connection, utc_now


def _loads_json(value: str, fallback: Any) -> Any:
    try:
        return json.loads(value)
    except (json.JSONDecodeError, TypeError):
        return fallback


def row_to_note(row: Any, include_embedding: bool = False, similarity: Optional[float] = None) -> dict[str, Any]:
    note = {
        "id": row["id"],
        "title": row["title"],
        "content": row["content"],
        "category": row["category"],
        "division": row["division"],
        "tags": _loads_json(row["tags"], []),
        "cluster_id": row["cluster_id"],
        "duplicate_of": row["duplicate_of"],
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }
    if similarity is not None:
        note["similarity"] = round(float(similarity), 4)
    if include_embedding:
        note["embedding"] = _loads_json(row["embedding"], [])
    return note


def list_notes(include_embedding: bool = False) -> list[dict[str, Any]]:
    with get_connection() as connection:
        rows = connection.execute("SELECT * FROM notes ORDER BY updated_at DESC").fetchall()
    return [row_to_note(row, include_embedding=include_embedding) for row in rows]


def get_note(note_id: int, include_embedding: bool = False) -> Optional[dict[str, Any]]:
    with get_connection() as connection:
        row = connection.execute("SELECT * FROM notes WHERE id = ?", (note_id,)).fetchone()
    return row_to_note(row, include_embedding=include_embedding) if row else None


def create_note(
    title: str,
    content: str,
    category: str,
    tags: list[str],
    embedding: list[float],
    duplicate_of: Optional[int] = None,
) -> int:
    timestamp = utc_now()
    with get_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO notes (title, content, category, division, tags, embedding, cluster_id, duplicate_of, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                title,
                content,
                category,
                "Organizing",
                json.dumps(tags),
                json.dumps(embedding),
                None,
                duplicate_of,
                timestamp,
                timestamp,
            ),
        )
        return int(cursor.lastrowid)


def update_note(
    note_id: int,
    title: str,
    content: str,
    category: str,
    tags: list[str],
    embedding: list[float],
    duplicate_of: Optional[int],
) -> None:
    with get_connection() as connection:
        connection.execute(
            """
            UPDATE notes
            SET title = ?, content = ?, category = ?, tags = ?, embedding = ?, duplicate_of = ?, updated_at = ?
            WHERE id = ?
            """,
            (title, content, category, json.dumps(tags), json.dumps(embedding), duplicate_of, utc_now(), note_id),
        )


def update_ai_fields(note_id: int, division: str, cluster_id: int) -> None:
    with get_connection() as connection:
        connection.execute(
            "UPDATE notes SET division = ?, cluster_id = ? WHERE id = ?",
            (division, cluster_id, note_id),
        )


def delete_note(note_id: int) -> None:
    with get_connection() as connection:
        connection.execute("DELETE FROM notes WHERE id = ?", (note_id,))


def count_notes() -> int:
    with get_connection() as connection:
        row = connection.execute("SELECT COUNT(*) AS count FROM notes").fetchone()
    return int(row["count"])
