
import faiss
import numpy as np
from fastembed import TextEmbedding


class OpporaRetriever:

    def __init__(self):
        print("Loading lightweight embedding model...")

        self.model = TextEmbedding(
            model_name="sentence-transformers/all-MiniLM-L6-v2"
        )

        self.dimension = 384
        self.index = faiss.IndexFlatIP(self.dimension)
        self.documents = []

        print("Embedding model loaded successfully.")

    def encode(self, texts):
        embeddings = list(self.model.embed(texts))

        return np.asarray(
            embeddings,
            dtype=np.float32
        )

    def add_documents(self, documents):
        if not documents:
            return 0

        embeddings = self.encode(documents)

        faiss.normalize_L2(embeddings)
        self.index.add(embeddings)
        self.documents.extend(documents)

        return len(documents)

    def search(self, query, top_k=5):
        if self.index.ntotal == 0:
            return []

        query_embedding = self.encode([query])
        faiss.normalize_L2(query_embedding)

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

import faiss
import numpy as np
from fastembed import TextEmbedding


class OpporaRetriever:

    def __init__(self):
        print("Loading lightweight embedding model...")

        self.model = TextEmbedding(
            model_name="sentence-transformers/all-MiniLM-L6-v2"
        )

        self.dimension = 384
        self.index = faiss.IndexFlatIP(self.dimension)
        self.documents = []

        print("Embedding model loaded successfully.")

    def encode(self, texts):
        embeddings = list(self.model.embed(texts))

        return np.asarray(
            embeddings,
            dtype=np.float32
        )

    def add_documents(self, documents):
        if not documents:
            return 0

        embeddings = self.encode(documents)

        faiss.normalize_L2(embeddings)
        self.index.add(embeddings)
        self.documents.extend(documents)

        return len(documents)

    def search(self, query, top_k=5):
        if self.index.ntotal == 0:
            return []

        query_embedding = self.encode([query])
        faiss.normalize_L2(query_embedding)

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
