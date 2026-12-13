
import json
import requests


OLLAMA_URL = "http://127.0.0.1:11434/api/generate"
MODEL_NAME = "qwen2.5:3b"


class OpporaQuestionReviewer:

    def _review_single_question(
        self,
        topic,
        question,
        question_number,
        reference_context
    ):
        """
        Review one question at a time to avoid the model
        returning an incomplete list of review results.
        """

        prompt = f"""
You are a strict technical interview question evaluator.

Review exactly ONE multiple-choice question.

REQUESTED TOPIC:
{topic}

REFERENCE MATERIAL:
{reference_context}

QUESTION:
{json.dumps(question, indent=2)}

Evaluate these criteria:

1. Topic relevance:
   Does the question directly test the requested topic?

2. Technical correctness:
   Is the supplied answer technically correct?

3. Unique correct answer:
   Is exactly ONE option correct?
   Reject if multiple options could be correct.

4. Clarity:
   Is the question unambiguous?

5. Distractors:
   Are the incorrect options genuinely incorrect?

6. Answer consistency:
   Does correct_answer match the uniquely correct option?

7. Explanation:
   Is the explanation technically correct?

8. Source support:
   Is the question supported by the reference material
   or established technical knowledge?

Be strict. Do not automatically trust the supplied answer.

Return ONLY valid JSON in this exact format:

{{
    "approved": false,
    "issues": [
        "Describe the problem"
    ],
    "suggestion": "How to improve the question",
    "feedback": "Brief evaluation"
}}

Set approved to true ONLY if every criterion passes.
If the question is ambiguous or has multiple correct answers,
set approved to false.
If there are no issues, return an empty issues array.
"""
        print(f"Reviewing question {question_number}...")
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": MODEL_NAME,
                "prompt": prompt,
                "stream": False,
                "format": "json",
                "options": {
                    "temperature": 0,
                    "repeat_penalty": 1.1
                }
            },
            timeout=600
        )

        response.raise_for_status()

        generated_text = response.json().get("response", "")

        if not generated_text:
            raise ValueError(
                f"Reviewer returned an empty response for question "
                f"{question_number}."
            )

        try:
            result = json.loads(generated_text)
        except json.JSONDecodeError as error:
            raise ValueError(
                f"Reviewer returned invalid JSON for question "
                f"{question_number}."
            ) from error

        if not isinstance(result, dict):
            raise ValueError(
                f"Invalid review object for question {question_number}."
            )

        if not isinstance(result.get("approved"), bool):
            raise ValueError(
                f"Missing approval status for question {question_number}."
            )

        issues = result.get("issues")

        if not isinstance(issues, list):
            raise ValueError(
                f"Invalid issues list for question {question_number}."
            )

        if not all(isinstance(issue, str) for issue in issues):
            raise ValueError(
                f"Invalid issue description for question {question_number}."
            )

        suggestion = result.get("suggestion", "")
        feedback = result.get("feedback", "")

        if not isinstance(suggestion, str):
            raise ValueError("Invalid reviewer suggestion.")

        if not isinstance(feedback, str):
            raise ValueError("Invalid reviewer feedback.")

        # Fail closed if the model reports issues.
        approved = result["approved"] and len(issues) == 0

        return {
            "question_number": question_number,
            "approved": approved,
            "issues": issues,
            "suggestion": suggestion,
            "feedback": feedback
        }

    def review_questions(
        self,
        topic,
        questions,
        reference_context
    ):
        """
        Review each question separately and combine results.
        """

        if not isinstance(questions, list) or not questions:
            raise ValueError("No questions provided for review.")

        results = []

        for index, question in enumerate(questions, start=1):

            result = self._review_single_question(
                topic=topic,
                question=question,
                question_number=index,
                reference_context=reference_context
            )

            results.append(result)

        all_approved = all(
            result["approved"] for result in results
        )

        failed_questions = [
            result for result in results
            if not result["approved"]
        ]

        overall_feedback = (
            "All questions passed the AI quality review."
            if all_approved
            else (
                f"{len(failed_questions)} out of {len(questions)} "
                "questions failed quality review."
            )
        )

        return {
            "approved": all_approved,
            "results": results,
            "overall_feedback": overall_feedback
        }

import json
import requests


OLLAMA_URL = "http://127.0.0.1:11434/api/generate"
MODEL_NAME = "qwen2.5:3b"


class OpporaQuestionReviewer:

    def _review_single_question(
        self,
        topic,
        question,
        question_number,
        reference_context
    ):
        """
        Review one question at a time to avoid the model
        returning an incomplete list of review results.
        """

        prompt = f"""
You are a strict technical interview question evaluator.

Review exactly ONE multiple-choice question.

REQUESTED TOPIC:
{topic}

REFERENCE MATERIAL:
{reference_context}

QUESTION:
{json.dumps(question, indent=2)}

Evaluate these criteria:

1. Topic relevance:
   Does the question directly test the requested topic?

2. Technical correctness:
   Is the supplied answer technically correct?

3. Unique correct answer:
   Is exactly ONE option correct?
   Reject if multiple options could be correct.

4. Clarity:
   Is the question unambiguous?

5. Distractors:
   Are the incorrect options genuinely incorrect?

6. Answer consistency:
   Does correct_answer match the uniquely correct option?

7. Explanation:
   Is the explanation technically correct?

8. Source support:
   Is the question supported by the reference material
   or established technical knowledge?

Be strict. Do not automatically trust the supplied answer.

Return ONLY valid JSON in this exact format:

{{
    "approved": false,
    "issues": [
        "Describe the problem"
    ],
    "suggestion": "How to improve the question",
    "feedback": "Brief evaluation"
}}

Set approved to true ONLY if every criterion passes.
If the question is ambiguous or has multiple correct answers,
set approved to false.
If there are no issues, return an empty issues array.
"""

        response = requests.post(
            OLLAMA_URL,
            json={
                "model": MODEL_NAME,
                "prompt": prompt,
                "stream": False,
                "format": "json",
                "options": {
                    "temperature": 0,
                    "repeat_penalty": 1.1
                }
            },
            timeout=300
        )

        response.raise_for_status()

        generated_text = response.json().get("response", "")

        if not generated_text:
            raise ValueError(
                f"Reviewer returned an empty response for question "
                f"{question_number}."
            )

        try:
            result = json.loads(generated_text)
        except json.JSONDecodeError as error:
            raise ValueError(
                f"Reviewer returned invalid JSON for question "
                f"{question_number}."
            ) from error

        if not isinstance(result, dict):
            raise ValueError(
                f"Invalid review object for question {question_number}."
            )

        if not isinstance(result.get("approved"), bool):
            raise ValueError(
                f"Missing approval status for question {question_number}."
            )

        issues = result.get("issues")

        if not isinstance(issues, list):
            raise ValueError(
                f"Invalid issues list for question {question_number}."
            )

        if not all(isinstance(issue, str) for issue in issues):
            raise ValueError(
                f"Invalid issue description for question {question_number}."
            )

        suggestion = result.get("suggestion", "")
        feedback = result.get("feedback", "")

        if not isinstance(suggestion, str):
            raise ValueError("Invalid reviewer suggestion.")

        if not isinstance(feedback, str):
            raise ValueError("Invalid reviewer feedback.")

        # Fail closed if the model reports issues.
        approved = result["approved"] and len(issues) == 0

        return {
            "question_number": question_number,
            "approved": approved,
            "issues": issues,
            "suggestion": suggestion,
            "feedback": feedback
        }

    def review_questions(
        self,
        topic,
        questions,
        reference_context
    ):
        """
        Review each question separately and combine results.
        """

        if not isinstance(questions, list) or not questions:
            raise ValueError("No questions provided for review.")

        results = []

        for index, question in enumerate(questions, start=1):

            result = self._review_single_question(
                topic=topic,
                question=question,
                question_number=index,
                reference_context=reference_context
            )

            results.append(result)

        all_approved = all(
            result["approved"] for result in results
        )

        failed_questions = [
            result for result in results
            if not result["approved"]
        ]

        overall_feedback = (
            "All questions passed the AI quality review."
            if all_approved
            else (
                f"{len(failed_questions)} out of {len(questions)} "
                "questions failed quality review."
            )
        )

        return {
            "approved": all_approved,
            "results": results,
            "overall_feedback": overall_feedback
        }
