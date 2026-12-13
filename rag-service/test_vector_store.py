from app.vector_store import PersistentVectorStore

store = PersistentVectorStore()

documents = [
    {
        "content": "Python supports lists, tuples, dictionaries and sets.",
        "metadata": {
            "source_url": "https://example.com/python",
            "title": "Python Basics",
            "source_type": "website",
            "chunk_index": 0,
            "fetched_at": "2026-12-11T00:00:00Z"
        }
    },
    {
        "content": "Binary search finds an element in a sorted array in logarithmic time.",
        "metadata": {
            "source_url": "https://example.com/dsa",
            "title": "Data Structures and Algorithms",
            "source_type": "website",
            "chunk_index": 0,
            "fetched_at": "2026-12-11T00:00:00Z"
        }
    }
]

added = store.add_documents(documents)
print("Documents added:", added)

results = store.search(
    "How does binary search work?",
    top_k=2
)

print("\nSearch results:")
for result in results:
    print(result)

print("\nFAISS index size:", store.retriever.index.ntotal)
