const express = require("express");

const authMiddleware =
    require("../middleware/authMiddleware");

const {
    generateMockTest
} = require("../services/mockTestService");

const {
    submitMockTest
} = require("../services/mockTestScoringService");

const MockTest =
    require("../models/MockTest");

const router = express.Router();


/*
====================================================
GENERATE MOCK TEST

POST /api/mock-tests

Body:

{
    "opportunityId": "...",
    "role": "ML Intern",
    "skill": "Machine Learning",
    "difficulty": "Medium",
    "questionCount": 10,
    "timeLimitMinutes": 30
}
====================================================
*/

router.post(
    "/",
    authMiddleware,
    async (req, res) => {
        try {
            const {
                opportunityId,
                role,
                skill,
                difficulty,
                questionCount,
                timeLimitMinutes
            } = req.body;

            const result =
                await generateMockTest({
                    userId:
                        req.userId,

                    opportunityId:
                        opportunityId ||
                        null,

                    role:
                        role ||
                        null,

                    skill:
                        skill ||
                        null,

                    difficulty:
                        difficulty ||
                        null,

                    questionCount:
                        questionCount
                            ? Number(
                                questionCount
                            )
                            : 10,

                    timeLimitMinutes:
                        timeLimitMinutes
                            ? Number(
                                timeLimitMinutes
                            )
                            : 30
                });

            res.status(201).json({
                message:
                    "Mock test generated successfully",

                test:
                    result.test,

                questions:
                    result.questions
            });

        } catch (error) {
            console.error(
                "Mock test generation error:",
                error
            );

            if (
                error.message ===
                "No matching questions found"
            ) {
                return res.status(404).json({
                    message:
                        "No matching questions found"
                });
            }

            res.status(500).json({
                message:
                    "Failed to generate mock test",

                error:
                    error.message
            });
        }
    }
);


/*
====================================================
SUBMIT MOCK TEST

POST /api/mock-tests/:testId/submit

Body:

{
    "answers": [
        {
            "questionId": "...",
            "answer": "..."
        }
    ]
}
====================================================
*/

router.post(
    "/:testId/submit",
    authMiddleware,
    async (req, res) => {
        try {
            const result =
                await submitMockTest(
                    req.userId,

                    req.params.testId,

                    req.body.answers
                );

            res.status(200).json({
                message:
                    "Mock test submitted successfully",

                result
            });

        } catch (error) {
            console.error(
                "Mock test submission error:",
                error
            );

            if (
                error.message ===
                "Mock test not found"
            ) {
                return res.status(404).json({
                    message:
                        "Mock test not found"
                });
            }

            if (
                error.message ===
                "Mock test already submitted"
            ) {
                return res.status(400).json({
                    message:
                        "Mock test already submitted"
                });
            }

            if (
                error.message ===
                "Answers must be an array"
            ) {
                return res.status(400).json({
                    message:
                        "Answers must be an array"
                });
            }

            res.status(500).json({
                message:
                    "Failed to submit mock test",

                error:
                    error.message
            });
        }
    }
);


/*
====================================================
GET MOCK TEST HISTORY

GET /api/mock-tests/history
====================================================
*/

router.get(
    "/history",
    authMiddleware,
    async (req, res) => {
        try {
            const tests =
                await MockTest.find({
                    user:
                        req.userId
                })
                    .populate(
                        "opportunity"
                    )
                    .sort({
                        createdAt: -1
                    });

            const completedTests =
                tests.filter(
                    test =>
                        test.status ===
                        "Completed"
                );

            const scores =
                completedTests.map(
                    test =>
                        test.percentage
                );

            const bestScore =
                scores.length > 0
                    ? Math.max(
                        ...scores
                    )
                    : 0;

            const averageScore =
                scores.length > 0
                    ? Math.round(
                        scores.reduce(
                            (
                                total,
                                score
                            ) =>
                                total +
                                score,
                            0
                        ) /
                        scores.length
                    )
                    : 0;

            res.status(200).json({
                summary: {
                    testsCompleted:
                        completedTests.length,

                    bestScore,

                    averageScore
                },

                tests
            });

        } catch (error) {
            console.error(
                "Mock test history error:",
                error
            );

            res.status(500).json({
                message:
                    "Failed to fetch mock test history",

                error:
                    error.message
            });
        }
    }
);

module.exports = router;