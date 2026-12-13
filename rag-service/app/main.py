
import logging
import os
from functools import lru_cache
from pathlib import Path

import requests
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

ENV_FILE = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(ENV_FILE)

from app.pipeline import OpporaRAGPipeline
from app.generator import OpporaQuestionGenerator

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("oppora-rag")

app = FastAPI(
    title="Oppora RAG Service",
    description="Retrieval-Augmented Generation service for technical interview preparation.",
    version="1.0.0"
)

DOCUMENTATION_URLS = [
    "https://docs.python.org/3/tutorial/index.html",
    "https://docs.python.org/3/tutorial/datastructures.html",
]


class RetrievalRequest(BaseModel):
    query: str = Field(min_length=3, max_length=1000)
    top_k: int = Field(default=5, ge=1, le=10)


class GenerationRequest(BaseModel):
    topic: str = Field(min_length=2, max_length=200)
    count: int = Field(default=5, ge=1, le=10)
    difficulty: str = Field(default="Medium")


@lru_cache()
def get_rag_pipeline():
    return OpporaRAGPipeline()


@lru_cache()
def get_question_generator():
    return OpporaQuestionGenerator(rag_pipeline=get_rag_pipeline())


@app.on_event("startup")
def initialize_knowledge_base():
    """Load approved Python documentation if the vector store is empty."""
    try:
        pipeline = get_rag_pipeline()
        current_count = pipeline.vector_store.retriever.index.ntotal

        if current_count > 0:
            logger.info(
                "Knowledge base already loaded: %s documents",
                current_count
            )
            return

        logger.info("Knowledge base is empty. Starting document ingestion.")

        for url in DOCUMENTATION_URLS:
            try:
                result = pipeline.ingest_url(url)
                logger.info(
                    "Ingested %s: %s chunks added",
                    url,
                    result["new_chunks_added"]
                )
            except Exception:
                logger.exception("Failed to ingest documentation URL: %s", url)

        final_count = pipeline.vector_store.retriever.index.ntotal
        logger.info("Knowledge base initialization complete: %s documents", final_count)

    except Exception:
        logger.exception("Knowledge base initialization failed.")


@app.get("/")
def home():
    return {
        "message": "Welcome to Oppora RAG Service",
        "status": "running"
    }


@app.get("/health")
def health():
    document_count = 0

    try:
        document_count = get_rag_pipeline().vector_store.retriever.index.ntotal
    except Exception:
        logger.exception("Could not read knowledge base status.")

    return {
        "status": "ok",
        "service": "Oppora RAG",
        "message": "RAG service is running",
        "generation_provider": "groq",
        "api_key_configured": bool(os.getenv("GROQ_API_KEY")),
        "knowledge_base_documents": document_count
    }


@app.post("/retrieve")
def retrieve_documents(request: RetrievalRequest):
    try:
        results = get_rag_pipeline().retrieve(
            query=request.query,
            top_k=request.top_k
        )

        return {
            "query": request.query,
            "total_results": len(results),
            "results": results
        }

    except Exception:
        logger.exception("Document retrieval failed.")
        raise HTTPException(
            status_code=500,
            detail="Document retrieval failed."
        )


@app.post("/generate")
def generate_questions(request: GenerationRequest):
    if request.difficulty not in ["Easy", "Medium", "Hard"]:
        raise HTTPException(
            status_code=400,
            detail="Difficulty must be Easy, Medium, or Hard."
        )

    if not os.getenv("GROQ_API_KEY"):
        raise HTTPException(
            status_code=503,
            detail="AI generation API key is not configured."
        )

    try:
        result = get_question_generator().generate_questions(
            topic=request.topic,
            count=request.count,
            difficulty=request.difficulty
        )

        return {
            "status": "success",
            "message": "Questions generated successfully.",
            **result
        }

    except requests.exceptions.Timeout:
        raise HTTPException(
            status_code=504,
            detail="The AI provider took too long to respond."
        )

    except requests.exceptions.HTTPError:
        raise HTTPException(
            status_code=502,
            detail="The AI provider rejected the generation request."
        )

    except requests.exceptions.RequestException:
        raise HTTPException(
            status_code=502,
            detail="Could not communicate with the AI provider."
        )

    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error))

    except Exception:
        logger.exception("Question generation failed.")
        raise HTTPException(
            status_code=500,
            detail="Question generation failed due to an internal error."
        )
