from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, Field


class NoteCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=180)
    content: str = Field(..., min_length=10)
    category: str = Field(..., min_length=1, max_length=80)
    tags: list[str] = Field(default_factory=list)


class NoteUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=2, max_length=180)
    content: Optional[str] = Field(default=None, min_length=10)
    category: Optional[str] = Field(default=None, min_length=1, max_length=80)
    tags: Optional[list[str]] = None


class ReferenceNote(BaseModel):
    id: int
    title: str
    category: str
    division: str
    tags: list[str]
    similarity: float
    reason: str


class NoteOut(BaseModel):
    id: int
    title: str
    content: str
    category: str
    division: str
    tags: list[str]
    cluster_id: Optional[int]
    duplicate_of: Optional[int]
    created_at: str
    updated_at: str
    similarity: Optional[float] = None


class NoteDetail(NoteOut):
    reference_notes: list[ReferenceNote] = Field(default_factory=list)
    duplicate_candidate: Optional[ReferenceNote] = None


class ClusterOut(BaseModel):
    id: int
    name: str
    note_count: int
    related_topics: list[str]
    note_ids: list[int]


class CategoryOut(BaseModel):
    name: str
    note_count: int
    overview: str
    related_topics: list[str]
    divisions: list[ClusterOut]
    note_ids: list[int]


class MessageOut(BaseModel):
    message: str
