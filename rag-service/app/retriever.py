from sentence_transformers import SentenceTransformer
import faiss
import numpy as np

class OpporaRetriever:
    def __init__(self):
        print("Loading embedding model...")

        self.model = SentenceTransformer(
            "sentence-transformers/all-MiniLM-L6-v2",
            device="cpu"
        )

        self.dimension = 384
        self.index = faiss.IndexFlatIP(self.dimension)
        self.documents = []

        print("Embedding model loaded successfully.")

    def add_documents(self, documents):
        if not documents:
            return 0

        embeddings = self.model.encode(
            documents,
            convert_to_numpy=True,
            normalize_embeddings=True
        )

        embeddings = np.asarray(
            embeddings,
            dtype=np.float32
        )

        self.index.add(embeddings)
        self.documents.extend(documents)

        return len(documents)

    def search(self, query, top_k=5):
        if self.index.ntotal == 0:
            return []

        query_embedding = self.model.encode(
            [query],
            convert_to_numpy=True,
            normalize_embeddings=True
        )

        query_embedding = np.asarray(
            query_embedding,
            dtype=np.float32
        )

        scores, indices = self.index.search(
            query_embedding,
            min(top_k, self.index.ntotal)
        )

        results = []

        for score, index in zip(scores[0], indices[0]):
            if index == -1:
                continue

            results.append({
                "content": self.documents[int(index)],
                "similarity": float(score)
            })

        return results
