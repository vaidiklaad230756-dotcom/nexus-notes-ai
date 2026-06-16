from __future__ import annotations

import math
import os
import re
from collections import defaultdict
from typing import Any, Optional

import numpy as np
from sklearn.cluster import KMeans
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS, HashingVectorizer, TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


class AIOrganizer:
    def __init__(self) -> None:
        self.model_name = os.getenv("EMBEDDING_MODEL", "all-MiniLM-L6-v2")
        self.embedding_backend = os.getenv("EMBEDDING_BACKEND", "auto").lower()
        self._model: Any = None
        self._model_checked = False
        self._fallback_vectorizer = HashingVectorizer(
            n_features=384,
            alternate_sign=False,
            norm="l2",
            stop_words="english",
        )

    def _sentence_model(self) -> Any:
        if self.embedding_backend in {"sklearn", "hashing", "fallback"}:
            self._model_checked = True
            return None

        if self._model_checked:
            return self._model

        self._model_checked = True
        try:
            from sentence_transformers import SentenceTransformer

            self._model = SentenceTransformer(self.model_name)
        except Exception:
            self._model = None
        return self._model

    def embed_texts(self, texts: list[str]) -> list[list[float]]:
        clean_texts = [self._normalize_text(text) for text in texts]
        model = self._sentence_model()
        if model is not None:
            embeddings = model.encode(clean_texts, normalize_embeddings=True)
            return embeddings.astype(float).tolist()

        matrix = self._fallback_vectorizer.transform(clean_texts)
        return matrix.toarray().astype(float).tolist()

    def embed_note(self, title: str, content: str) -> list[float]:
        return self.embed_texts([f"{title}\n\n{content}"])[0]

    def semantic_search(self, query: str, notes: list[dict[str, Any]], limit: int = 25) -> list[dict[str, Any]]:
        if not notes:
            return []
        query_embedding = self.embed_texts([query])[0]
        ranked = self._rank_against_embedding(query_embedding, notes)
        filtered = [item for item in ranked if item["similarity"] >= 0.08]
        return filtered[:limit] if filtered else ranked[: min(limit, len(ranked))]

    def context_candidates(self, note_id: int, notes: list[dict[str, Any]], limit: int = 4) -> list[dict[str, Any]]:
        current = next((note for note in notes if note["id"] == note_id), None)
        if not current:
            return []
        others = [note for note in notes if note["id"] != note_id]
        return self._rank_against_embedding(current["embedding"], others)[:limit]

    def reference_notes(self, note_id: int, notes: list[dict[str, Any]], limit: int = 4) -> list[dict[str, Any]]:
        current = next((note for note in notes if note["id"] == note_id), None)
        if not current:
            return []

        ranked = self.context_candidates(note_id, notes, limit=max(limit * 3, 8))
        references: list[dict[str, Any]] = []
        for candidate in ranked:
            same_category = candidate["category"].lower() == current["category"].lower()
            same_division = candidate["division"].lower() == current["division"].lower()
            threshold = 0.18 if same_category else 0.62
            if candidate["similarity"] < threshold:
                continue

            candidate["reason"] = self._reference_reason(same_category, same_division)
            references.append(candidate)
            if len(references) >= limit:
                break
        return references

    def duplicate_candidate(
        self,
        embedding: list[float],
        notes: list[dict[str, Any]],
        threshold: Optional[float] = None,
        exclude_id: Optional[int] = None,
    ) -> Optional[dict[str, Any]]:
        threshold = threshold if threshold is not None else float(os.getenv("DUPLICATE_THRESHOLD", "0.92"))
        pool = [note for note in notes if note["id"] != exclude_id]
        ranked = self._rank_against_embedding(embedding, pool)
        if ranked and ranked[0]["similarity"] >= threshold:
            return ranked[0]
        return None

    def suggest_tags(self, title: str, content: str, existing_tags: Optional[list[str]] = None, limit: int = 6) -> list[str]:
        tags: list[str] = []
        for tag in existing_tags or []:
            clean_tag = self._tagify(tag)
            if clean_tag and clean_tag not in tags:
                tags.append(clean_tag)

        text = f"{title}. {content}"
        for phrase in self._top_terms([text], max_terms=12):
            tag = self._tagify(phrase)
            if tag and tag not in tags:
                tags.append(tag)
            if len(tags) >= limit:
                break

        if not tags:
            tags.append("knowledge")
        return tags[:limit]

    def cluster_notes(self, notes: list[dict[str, Any]]) -> list[dict[str, Any]]:
        if not notes:
            return []

        if len(notes) == 1:
            topics = self._top_terms([self._note_text(notes[0])], max_terms=5)
            return [
                {
                    "id": 0,
                    "name": self._label_from_terms(topics),
                    "note_count": 1,
                    "related_topics": topics,
                    "note_ids": [notes[0]["id"]],
                }
            ]

        embeddings = np.array([note["embedding"] for note in notes], dtype=float)
        cluster_count = min(len(notes), max(2, round(math.sqrt(len(notes)))))
        if len(notes) <= 2:
            cluster_count = 1

        if cluster_count == 1:
            labels = np.zeros(len(notes), dtype=int)
        else:
            model = KMeans(n_clusters=cluster_count, random_state=42, n_init=10)
            labels = model.fit_predict(embeddings)

        groups: dict[int, list[dict[str, Any]]] = defaultdict(list)
        for note, label in zip(notes, labels):
            groups[int(label)].append(note)

        clusters: list[dict[str, Any]] = []
        for index, label in enumerate(sorted(groups.keys())):
            grouped_notes = groups[label]
            texts = [self._note_text(note) for note in grouped_notes]
            topics = self._top_terms(texts, max_terms=6)
            clusters.append(
                {
                    "id": index,
                    "name": self._label_from_terms(topics),
                    "note_count": len(grouped_notes),
                    "related_topics": topics,
                    "note_ids": [note["id"] for note in grouped_notes],
                }
            )
        return clusters

    def summarize_category(self, notes: list[dict[str, Any]]) -> tuple[str, list[str]]:
        topics = self._top_terms([self._note_text(note) for note in notes], max_terms=6)
        if not topics:
            return "AI has not found a clear internal division yet.", []
        overview = f"AI divisions in this category center on {', '.join(topics[:3])}."
        return overview, topics

    def _rank_against_embedding(self, embedding: list[float], notes: list[dict[str, Any]]) -> list[dict[str, Any]]:
        if not notes:
            return []
        matrix = np.array([note["embedding"] for note in notes], dtype=float)
        scores = cosine_similarity(np.array([embedding], dtype=float), matrix)[0]
        ranked: list[dict[str, Any]] = []
        for note, score in zip(notes, scores):
            copy = {key: value for key, value in note.items() if key != "embedding"}
            copy["similarity"] = round(float(score), 4)
            ranked.append(copy)
        return sorted(ranked, key=lambda item: item["similarity"], reverse=True)

    def _top_terms(self, texts: list[str], max_terms: int = 6) -> list[str]:
        clean_texts = [self._normalize_text(text) for text in texts if text.strip()]
        if not clean_texts:
            return []
        try:
            vectorizer = TfidfVectorizer(
                stop_words="english",
                ngram_range=(1, 2),
                max_features=48,
                token_pattern=r"(?u)\b[a-zA-Z][a-zA-Z0-9+\-]{2,}\b",
            )
            matrix = vectorizer.fit_transform(clean_texts)
            scores = np.asarray(matrix.sum(axis=0)).ravel()
            terms = vectorizer.get_feature_names_out()
        except ValueError:
            return []

        ranked_indices = scores.argsort()[::-1]
        output: list[str] = []
        for index in ranked_indices:
            term = terms[index].replace("-", " ").strip().lower()
            if self._is_useful_term(term, output):
                output.append(term)
            if len(output) >= max_terms:
                break
        return output

    def _label_from_terms(self, terms: list[str]) -> str:
        if not terms:
            return "General Context"
        phrase = terms[0]
        words = [word.capitalize() for word in phrase.split()[:3]]
        return " ".join(words)

    def _reference_reason(self, same_category: bool, same_division: bool) -> str:
        if same_category and same_division:
            return "Same category and AI division"
        if same_category:
            return "Same user category with overlapping context"
        return "Strong cross-category reference"

    def _tagify(self, value: str) -> str:
        value = value.lower().replace("#", "")
        value = re.sub(r"[^a-z0-9]+", "", value)
        return value[:28]

    def _normalize_text(self, text: str) -> str:
        return re.sub(r"\s+", " ", text or "").strip()

    def _note_text(self, note: dict[str, Any]) -> str:
        return f"{note.get('title', '')}. {note.get('content', '')}"

    def _is_useful_term(self, term: str, chosen: list[str]) -> bool:
        if len(term) < 3 or term in ENGLISH_STOP_WORDS:
            return False
        if any(term in previous or previous in term for previous in chosen):
            return False
        return True
