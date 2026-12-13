from datetime import datetime, timezone


def chunk_text(
    text,
    chunk_size=500,
    overlap=100
):
    """
    Split text into overlapping word-based chunks.
    """

    if not isinstance(text, str) or not text.strip():
        return []

    if chunk_size <= 0:
        raise ValueError("chunk_size must be positive")

    if overlap < 0 or overlap >= chunk_size:
        raise ValueError(
            "overlap must be non-negative and smaller than chunk_size"
        )

    words = text.split()
    chunks = []

    start = 0

    while start < len(words):
        end = min(start + chunk_size, len(words))

        content = " ".join(words[start:end])

        chunks.append(content)

        if end == len(words):
            break

        start = end - overlap

    return chunks


def create_document_chunks(
    text,
    source_url,
    title,
    source_type="website"
):
    """
    Create chunks with source metadata.
    """

    chunks = chunk_text(text)

    fetched_at = datetime.now(
        timezone.utc
    ).isoformat()

    documents = []

    for index, content in enumerate(chunks):

        documents.append({
            "content": content,
            "metadata": {
                "source_url": source_url,
                "title": title,
                "source_type": source_type,
                "chunk_index": index,
                "fetched_at": fetched_at
            }
        })

    return documents
