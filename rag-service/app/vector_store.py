
import json
import hashlib
import faiss
import numpy as np

from pathlib import Path
from app.retriever import OpporaRetriever


class PersistentVectorStore:

    def __init__(self, storage_dir="data"):
        self.storage_dir = Path(storage_dir)
        self.storage_dir.mkdir(
            parents=True,
            exist_ok=True
        )

        self.index_path = self.storage_dir / "index.faiss"
        self.documents_path = self.storage_dir / "documents.json"

        self.retriever = OpporaRetriever()

        self.load()

    @staticmethod
    def get_document_id(document):
        metadata = document.get("metadata", {})

        identity = "|".join([
            metadata.get("source_url", ""),
            str(metadata.get("chunk_index", 0)),
            document.get("content", "")
        ])

        return hashlib.sha256(
            identity.encode("utf-8")
        ).hexdigest()

    def add_documents(self, documents):

        existing_ids = {
            document.get("document_id")
            or self.get_document_id(document)
            for document in self.retriever.documents
        }

        new_documents = []

        for document in documents:
            document = dict(document)
            document["metadata"] = dict(
                document.get("metadata", {})
            )

            document_id = self.get_document_id(document)

            if document_id in existing_ids:
                continue

            document["document_id"] = document_id
            new_documents.append(document)
            existing_ids.add(document_id)

        if not new_documents:
            return 0

        contents = [
            item["content"]
            for item in new_documents
        ]

        embeddings = self.retriever.model.encode(
            contents,
            convert_to_numpy=True,
            normalize_embeddings=True
        )

        embeddings = np.asarray(
            embeddings,
            dtype=np.float32
        )

        self.retriever.index.add(embeddings)

        self.retriever.documents.extend(
            new_documents
        )

        self.save()

        return len(new_documents)

    def search(self, query, top_k=5):

        if self.retriever.index.ntotal == 0:
            return []

        query_embedding = self.retriever.model.encode(
            [query],
            convert_to_numpy=True,
            normalize_embeddings=True
        )

        query_embedding = np.asarray(
            query_embedding,
            dtype=np.float32
        )

        scores, indices = self.retriever.index.search(
            query_embedding,
            min(top_k, self.retriever.index.ntotal)
        )

        results = []

        for score, index in zip(scores[0], indices[0]):

            if index == -1:
                continue

            document = self.retriever.documents[int(index)]

            results.append({
                "content": document["content"],
                "metadata": document["metadata"],
                "document_id": document["document_id"],
                "similarity": float(score)
            })

        return results

    def save(self):

        faiss.write_index(
            self.retriever.index,
            str(self.index_path)
        )

        with open(
            self.documents_path,
            "w",
            encoding="utf-8"
        ) as file:

            json.dump(
                self.retriever.documents,
                file,
                ensure_ascii=False,
                indent=2
            )

    def load(self):

        if not (
            self.index_path.exists()
            and self.documents_path.exists()
        ):
            return

        index = faiss.read_index(
            str(self.index_path)
        )

        with open(
            self.documents_path,
            "r",
            encoding="utf-8"
        ) as file:

            documents = json.load(file)

        if index.ntotal != len(documents):
            raise ValueError(
                "FAISS index and document metadata are inconsistent"
            )

        if index.d != self.retriever.dimension:
            raise ValueError(
                "Stored FAISS index has an incompatible dimension"
            )

        # Backfill IDs and remove any legacy duplicates.
        unique_documents = []
        seen_ids = set()

        for document in documents:
            document = dict(document)
            document["metadata"] = dict(
                document.get("metadata", {})
            )

            document_id = self.get_document_id(document)

            if document_id in seen_ids:
                continue

            document["document_id"] = document_id
            seen_ids.add(document_id)
            unique_documents.append(document)

        if len(unique_documents) != len(documents):
            # Rebuild the index to keep vector positions aligned.
            self.retriever.index = faiss.IndexFlatIP(
                self.retriever.dimension
            )

            if unique_documents:
                embeddings = self.retriever.model.encode(
                    [
                        item["content"]
                        for item in unique_documents
                    ],
                    convert_to_numpy=True,
                    normalize_embeddings=True
                )

                embeddings = np.asarray(
                    embeddings,
                    dtype=np.float32
                )

                self.retriever.index.add(embeddings)

            self.retriever.documents = unique_documents
            self.save()

        else:
            self.retriever.index = index
            self.retriever.documents = unique_documents
