
from functools import lru_cache

import requests

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from app.pipeline import OpporaRAGPipeline
from app.generator import OpporaQuestionGenerator


app = FastAPI(
    title="Oppora RAG Service",
    description=(
        "Retrieval-Augmented Generation service for "
        "technical interview preparation."
    ),
    version="1.0.0"
)


# --------------------------------------------------
# Request models
# --------------------------------------------------

class RetrievalRequest(BaseModel):
    query: str = Field(min_length=3, max_length=1000)
    top_k: int = Field(default=5, ge=1, le=10)


class GenerationRequest(BaseModel):
    topic: str = Field(min_length=2, max_length=200)
    count: int = Field(default=5, ge=1, le=10)
    difficulty: str = Field(default="Medium")


# --------------------------------------------------
# Cached service instances
# --------------------------------------------------

@lru_cache()
def get_rag_pipeline():
    return OpporaRAGPipeline()


@lru_cache()
def get_question_generator():
    return OpporaQuestionGenerator(
        rag_pipeline=get_rag_pipeline()
    )


# --------------------------------------------------
# Basic endpoints
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to Oppora RAG Service",
        "status": "running"
    }


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "Oppora RAG",
        "message": "RAG service is running"
    }


# --------------------------------------------------
# Retrieval endpoint
# --------------------------------------------------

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

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Retrieval failed: {str(error)}"
        )


# --------------------------------------------------
# Question generation endpoint
# --------------------------------------------------

@app.post("/generate")
def generate_questions(request: GenerationRequest):

    if request.difficulty not in ["Easy", "Medium", "Hard"]:
        raise HTTPException(
            status_code=400,
            detail="Difficulty must be Easy, Medium, or Hard."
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

    except requests.exceptions.ConnectionError:
        raise HTTPException(
            status_code=503,
            detail=(
                "Cannot connect to Ollama. "
                "Make sure Ollama is running."
            )
        )

    except requests.exceptions.Timeout:
        raise HTTPException(
            status_code=504,
            detail="The AI model took too long to respond."
        )

    except requests.exceptions.RequestException:
        raise HTTPException(
            status_code=502,
            detail="There was an error communicating with Ollama."
        )

    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error)
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Question generation failed due to an internal error."
        )
