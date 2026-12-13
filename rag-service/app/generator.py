
import json
import os
import re
import requests

from app.pipeline import OpporaRAGPipeline


GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL_NAME = os.getenv("GROQ_MODEL", "openai/gpt-oss-20b")


class OpporaQuestionGenerator:

    def __init__(self, rag_pipeline=None):
        self.rag_pipeline = rag_pipeline or OpporaRAGPipeline()

    def _validate_questions(self, questions, count):

        if not isinstance(questions, list) or len(questions) != count:
            raise ValueError("Incorrect number of generated questions.")

        for index, question in enumerate(questions, start=1):

            if not isinstance(question, dict):
                raise ValueError(f"Question {index} is invalid.")

            if not str(question.get("question", "")).strip():
                raise ValueError(f"Question {index} is empty.")

            options = question.get("options")

            if not isinstance(options, list) or len(options) != 4:
                raise ValueError(f"Question {index} needs four options.")

            options = [str(option).strip() for option in options]

            if any(not option for option in options):
                raise ValueError(f"Question {index} has an empty option.")

            if len({option.casefold() for option in options}) != 4:
                raise ValueError(f"Question {index} has duplicate options.")

            answer = str(question.get("correct_answer", "")).strip()

            label_match = re.fullmatch(
                r"(?:OPTION\s*)?([A-D])[\s.)]*",
                answer,
                flags=re.IGNORECASE
            )

            if label_match:
                answer = options["ABCD".index(
                    label_match.group(1).upper()
                )]
            else:
                match = next(
                    (
                        option for option in options
                        if option.casefold() == answer.casefold()
                    ),
                    None
                )

                if match is None:
                    raise ValueError(
                        f"Question {index} has an invalid answer."
                    )

                answer = match

            explanation = question.get("explanation")

            if not isinstance(explanation, str) or not explanation.strip():
                raise ValueError(
                    f"Question {index} has no explanation."
                )

            question["options"] = options
            question["correct_answer"] = answer
            question["type"] = "MCQ"

        return questions

    def generate_questions(
        self,
        topic,
        count=5,
        difficulty="Medium"
    ):

        if not isinstance(topic, str) or not topic.strip():
            raise ValueError("Topic cannot be empty.")

        if not 1 <= count <= 10:
            raise ValueError("Question count must be between 1 and 10.")

        if difficulty not in ["Easy", "Medium", "Hard"]:
            raise ValueError("Invalid difficulty.")

        api_key = os.getenv("GROQ_API_KEY")

        if not api_key:
            raise RuntimeError("GROQ_API_KEY environment variable is missing.")

        # Retrieve reference material.
        documents = self.rag_pipeline.retrieve(
            query=topic,
            top_k=5
        )

        if not documents:
            raise ValueError("No relevant reference material found.")

        context_parts = []
        sources = []

        for document in documents:
            content = document.get("content", "")
            metadata = document.get("metadata", {})

            if content:
                context_parts.append(content)

            url = metadata.get("source_url")

            if url and url not in sources:
                sources.append(url)

        context = "\n\n".join(context_parts)

        if not context.strip():
            raise ValueError("Retrieved content is empty.")

        prompt = f"""
Generate exactly {count} technical multiple-choice interview questions.

TOPIC: {topic}
DIFFICULTY: {difficulty}

REFERENCE MATERIAL:
{context}

RULES:
- Every question must directly test the requested topic.
- Use the reference material as the factual basis.
- Generate different questions testing different concepts.
- Prefer practical and code-based questions.
- Each question must have exactly four unique options.
- Exactly one option must be correct.
- Do not use combination answers such as "Both A and B".
- correct_answer must contain the exact correct option text.
- Every question must have a clear explanation.
- Avoid repeated questions and options.
- Do not invent unsupported technical facts.

Return only valid JSON in this format:

{{
  "questions": [
    {{
      "question": "Question text",
      "type": "MCQ",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct_answer": "Exact correct option text",
      "explanation": "Explanation"
    }}
  ]
}}
"""

        response = requests.post(
            GROQ_API_URL,
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json"
            },
            json={
                "model": MODEL_NAME,
                "messages": [
                    {
                        "role": "system",
                        "content": (
                            "You are a precise technical interview "
                            "question generator. Follow the requested "
                            "JSON format exactly."
                        )
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                "temperature": 0.2,
                "max_completion_tokens": 5000,
                "response_format": {
                    "type": "json_object"
                }
            },
            timeout=180
        )

        response.raise_for_status()

        response_data = response.json()
        choices = response_data.get("choices", [])

        if not choices:
            raise ValueError("Groq returned no completion choices.")

        generated_text = (
            choices[0].get("message", {}).get("content", "")
        )

        if not generated_text:
            raise ValueError("Groq returned an empty response.")

        result = json.loads(generated_text)

        questions = self._validate_questions(
            result.get("questions"),
            count
        )

        return {
            "topic": topic,
            "difficulty": difficulty,
            "questions": questions,
            "sources": sources
        }
