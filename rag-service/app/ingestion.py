
import requests

from bs4 import BeautifulSoup
from urllib.parse import urlparse
from datetime import datetime, timezone


ALLOWED_DOMAINS = {
    "docs.python.org",
}

USER_AGENT = "OpporaEducationalResearchBot/1.0"

MAX_RESPONSE_SIZE = 2 * 1024 * 1024


def validate_url(url):
    parsed = urlparse(url)

    if parsed.scheme != "https":
        raise ValueError("Only HTTPS URLs are allowed")

    if not parsed.hostname:
        raise ValueError("Invalid URL")

    if parsed.username or parsed.password:
        raise ValueError("URL credentials are not allowed")

    hostname = parsed.hostname.lower().rstrip(".")

    if hostname not in ALLOWED_DOMAINS:
        raise ValueError("Website domain is not approved")

    return hostname


def fetch_website_content(url):

    validate_url(url)

    with requests.get(
        url,
        headers={"User-Agent": USER_AGENT},
        timeout=(5, 15),
        allow_redirects=False,
        stream=True
    ) as response:

        response.raise_for_status()

        content_type = response.headers.get(
            "Content-Type", ""
        ).lower()

        if "text/html" not in content_type:
            raise ValueError("URL does not return HTML")

        content_length = response.headers.get(
            "Content-Length"
        )

        if content_length and int(content_length) > MAX_RESPONSE_SIZE:
            raise ValueError("Page exceeds maximum allowed size")

        chunks = []
        total_size = 0

        for part in response.iter_content(8192):

            total_size += len(part)

            if total_size > MAX_RESPONSE_SIZE:
                raise ValueError("Page exceeds maximum allowed size")

            chunks.append(part)

        html = b"".join(chunks).decode(
            response.encoding or "utf-8",
            errors="replace"
        )

    soup = BeautifulSoup(html, "html.parser")

    for element in soup([
        "script",
        "style",
        "nav",
        "footer",
        "header",
        "noscript",
        "form"
    ]):
        element.decompose()

    title = (
        soup.title.get_text(strip=True)
        if soup.title
        else "Untitled"
    )

    main_content = soup.find("main") or soup.body

    if not main_content:
        raise ValueError("No readable page content found")

    text = main_content.get_text(
        separator=" ",
        strip=True
    )

    if len(text.split()) < 30:
        raise ValueError("Insufficient page content")

    return {
        "url": url,
        "title": title,
        "content": text,
        "fetched_at": datetime.now(
            timezone.utc
        ).isoformat()
    }


def ingest_website(url):

    page = fetch_website_content(url)

    from app.chunker import create_document_chunks

    documents = create_document_chunks(
        text=page["content"],
        source_url=page["url"],
        title=page["title"],
        source_type="website"
    )

    return {
        "page": page,
        "documents": documents
    }
