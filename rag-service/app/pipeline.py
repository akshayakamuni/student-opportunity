from app.ingestion import ingest_website
from app.vector_store import PersistentVectorStore


class OpporaRAGPipeline:

    def __init__(self):
        self.vector_store = PersistentVectorStore()

    def ingest_url(self, url):
        """
        Fetch a permitted webpage, chunk it,
        and store its embeddings in FAISS.
        """

        result = ingest_website(url)

        added = self.vector_store.add_documents(
            result["documents"]
        )

        return {
            "title": result["page"]["title"],
            "source_url": result["page"]["url"],
            "total_chunks": len(result["documents"]),
            "new_chunks_added": added,
            "duplicates_skipped": (
                len(result["documents"]) - added
            )
        }

    def retrieve(self, query, top_k=5):
        """
        Retrieve relevant website content.
        """

        return self.vector_store.search(
            query=query,
            top_k=top_k
        )
