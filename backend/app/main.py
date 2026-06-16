from __future__ import annotations

import json
import os
from collections import defaultdict
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from app import repository
from app.database import init_db
from app.schemas import (
    CategoryOut,
    MessageOut,
    NoteCreate,
    NoteDetail,
    NoteOut,
    NoteUpdate,
    ReferenceNote,
)
from app.services.ai_service import AIOrganizer


load_dotenv()

app = FastAPI(
    title="Nexus Notes AI API",
    description="Semantic organization, clustering, and discovery API for professional note libraries.",
    version="1.0.0",
)

frontend_origin = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_origin, "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

organizer = AIOrganizer()


@app.on_event("startup")
def on_startup() -> None:
    init_db()
    if os.getenv("SEED_SAMPLE_DATA", "true").lower() == "true":
        seed_database_if_empty()


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "healthy", "service": "nexus-notes-ai"}


@app.get("/notes", response_model=list[NoteOut])
def get_notes(q: str = Query(default="", description="Natural language semantic search query.")) -> list[dict[str, Any]]:
    notes = repository.list_notes(include_embedding=True)
    if q.strip():
        return organizer.semantic_search(q, notes)
    return [{key: value for key, value in note.items() if key != "embedding"} for note in notes]


@app.post("/notes", response_model=NoteDetail, status_code=201)
def create_note(payload: NoteCreate) -> dict[str, Any]:
    embedding = organizer.embed_note(payload.title, payload.content)
    existing_notes = repository.list_notes(include_embedding=True)
    duplicate = organizer.duplicate_candidate(embedding, existing_notes)
    tags = organizer.suggest_tags(payload.title, payload.content, payload.tags)
    note_id = repository.create_note(
        title=payload.title,
        content=payload.content,
        category=normalize_category(payload.category),
        tags=tags,
        embedding=embedding,
        duplicate_of=duplicate["id"] if duplicate else None,
    )
    refresh_ai_state()
    return note_detail_payload(note_id)


@app.get("/notes/{note_id}", response_model=NoteDetail)
def get_note(note_id: int) -> dict[str, Any]:
    return note_detail_payload(note_id)


@app.patch("/notes/{note_id}", response_model=NoteDetail)
def update_note(note_id: int, payload: NoteUpdate) -> dict[str, Any]:
    current = repository.get_note(note_id, include_embedding=True)
    if not current:
        raise HTTPException(status_code=404, detail="Note not found.")

    title = payload.title if payload.title is not None else current["title"]
    content = payload.content if payload.content is not None else current["content"]
    category = normalize_category(payload.category if payload.category is not None else current["category"])
    tags = (
        organizer.suggest_tags(title, content, payload.tags)
        if payload.tags is not None
        else organizer.suggest_tags(title, content, current["tags"])
    )
    embedding = organizer.embed_note(title, content)
    existing_notes = repository.list_notes(include_embedding=True)
    duplicate = organizer.duplicate_candidate(embedding, existing_notes, exclude_id=note_id)
    repository.update_note(
        note_id=note_id,
        title=title,
        content=content,
        category=category,
        tags=tags,
        embedding=embedding,
        duplicate_of=duplicate["id"] if duplicate else None,
    )
    refresh_ai_state()
    return note_detail_payload(note_id)


@app.delete("/notes/{note_id}", response_model=MessageOut)
def delete_note(note_id: int) -> dict[str, str]:
    if not repository.get_note(note_id):
        raise HTTPException(status_code=404, detail="Note not found.")
    repository.delete_note(note_id)
    refresh_ai_state()
    return {"message": "Note deleted successfully."}


@app.get("/categories", response_model=list[CategoryOut])
def get_categories() -> list[dict[str, Any]]:
    notes = repository.list_notes(include_embedding=True)
    grouped: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for note in notes:
        grouped[note["category"]].append(note)

    categories: list[dict[str, Any]] = []
    for name, category_notes in grouped.items():
        overview, topics = organizer.summarize_category(category_notes)
        divisions = organizer.cluster_notes(category_notes)
        categories.append(
            {
                "name": name,
                "note_count": len(category_notes),
                "overview": overview,
                "related_topics": topics,
                "divisions": divisions,
                "note_ids": [note["id"] for note in category_notes],
            }
        )
    return sorted(categories, key=lambda item: item["note_count"], reverse=True)


@app.post("/seed", response_model=MessageOut)
def seed_sample_data() -> dict[str, str]:
    inserted = load_sample_notes(force=False)
    refresh_ai_state()
    if inserted == 0:
        return {"message": "Sample dataset is already available."}
    return {"message": f"Loaded {inserted} sample notes."}


def note_detail_payload(note_id: int) -> dict[str, Any]:
    note = repository.get_note(note_id, include_embedding=True)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found.")
    notes = repository.list_notes(include_embedding=True)
    references = organizer.reference_notes(note_id, notes)
    duplicate = None
    if note["duplicate_of"] is not None:
        duplicate = next((item for item in references if item["id"] == note["duplicate_of"]), None)
        if duplicate is None:
            duplicate_note = repository.get_note(note["duplicate_of"], include_embedding=False)
            if duplicate_note:
                duplicate = {**duplicate_note, "similarity": 1.0, "reason": "Duplicate candidate"}

    payload = {key: value for key, value in note.items() if key != "embedding"}
    payload["reference_notes"] = [to_reference_note(item) for item in references]
    payload["duplicate_candidate"] = to_reference_note(duplicate) if duplicate else None
    return payload


def to_reference_note(note: dict[str, Any]) -> ReferenceNote:
    return ReferenceNote(
        id=note["id"],
        title=note["title"],
        category=note["category"],
        division=note["division"],
        tags=note["tags"],
        similarity=float(note.get("similarity", 0)),
        reason=note.get("reason", "Context reference"),
    )


def refresh_ai_state() -> None:
    notes = repository.list_notes(include_embedding=True)
    grouped: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for note in notes:
        grouped[note["category"]].append(note)

    cluster_index = 0
    for category_notes in grouped.values():
        clusters = organizer.cluster_notes(category_notes)
        for cluster in clusters:
            for note_id in cluster["note_ids"]:
                repository.update_ai_fields(note_id, division=cluster["name"], cluster_id=cluster_index)
            cluster_index += 1


def seed_database_if_empty() -> None:
    if repository.count_notes() == 0:
        load_sample_notes(force=True)
        refresh_ai_state()


def load_sample_notes(force: bool = False) -> int:
    if not force and repository.count_notes() > 0:
        return 0

    data_path = Path(__file__).resolve().parents[1] / "sample_data" / "notes.json"
    notes = json.loads(data_path.read_text(encoding="utf-8"))
    inserted = 0
    for item in notes:
        embedding = organizer.embed_note(item["title"], item["content"])
        existing_notes = repository.list_notes(include_embedding=True)
        duplicate = organizer.duplicate_candidate(embedding, existing_notes)
        tags = organizer.suggest_tags(item["title"], item["content"], item.get("tags", []))
        repository.create_note(
            title=item["title"],
            content=item["content"],
            category=normalize_category(item.get("category", "General")),
            tags=tags,
            embedding=embedding,
            duplicate_of=duplicate["id"] if duplicate else None,
        )
        inserted += 1
    return inserted


def normalize_category(value: str) -> str:
    clean_value = " ".join(value.strip().split())
    return clean_value[:80] if clean_value else "General"
