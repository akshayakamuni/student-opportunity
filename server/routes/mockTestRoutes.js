
const express = require("express");
const mongoose = require("mongoose");

const authMiddleware = require("../middleware/authMiddleware");

const {
    generateMockTest
} = require("../services/mockTestService");

const {
    submitMockTest
} = require("../services/mockTestScoringService");

const MockTest = require("../models/MockTest");

const router = express.Router();


/*
====================================================
GENERATE MOCK TEST
POST /api/mock-tests
====================================================
*/

router.post("/", authMiddleware, async (req, res) => {
    try {
        const {
            opportunityId,
            role,
            skill,
            difficulty,
            questionCount,
            timeLimitMinutes
        } = req.body;

        const result = await generateMockTest({
            userId: req.userId,
            opportunityId: opportunityId || null,
            role: role || null,
            skill: skill || null,
            difficulty: difficulty || "Medium",
            questionCount: Number(questionCount || 5),
            timeLimitMinutes: Number(timeLimitMinutes || 30)
        });

        return res.status(201).json({
            message: "Mock test generated successfully",
            test: result.test,
            questions: result.questions
        });

    } catch (error) {
        console.error("Mock test generation error:", error);

        return res.status(error.status || 500).json({
            message: error.message || "Failed to generate mock test"
        });
    }
});


/*
====================================================
SUBMIT MOCK TEST
POST /api/mock-tests/:testId/submit
====================================================
*/

router.post("/:testId/submit", authMiddleware, async (req, res) => {
    try {
        const result = await submitMockTest(
            req.userId,
            req.params.testId,
            req.body.answers
        );

        return res.status(200).json({
            message: "Mock test submitted successfully",
            result
        });

    } catch (error) {
        console.error("Mock test submission error:", error);

        const status =
            error.message === "Mock test not found" ? 404 :
            error.message === "Mock test already submitted" ? 400 :
            error.message === "Answers must be an array" ? 400 :
            500;

        return res.status(status).json({
            message: error.message || "Failed to submit mock test"
        });
    }
});


/*
====================================================
GET SAVED MOCK TEST RESULT
GET /api/mock-tests/:testId/result
====================================================
*/

router.get("/:testId/result", authMiddleware, async (req, res) => {
    try {
        const { testId } = req.params;

        if (!mongoose.isValidObjectId(testId)) {
            return res.status(400).json({
                message: "Invalid mock test ID"
            });
        }

        const mockTest = await MockTest.findOne({
            _id: testId,
            user: req.userId
        }).populate("questions.question");

        if (!mockTest) {
            return res.status(404).json({
                message: "Mock test not found"
            });
        }

        if (mockTest.status !== "Completed") {
            return res.status(400).json({
                message: "This mock test has not been submitted"
            });
        }

        const skillStats = {};
        const topicStats = {};
        const questionReview = [];

        let correctCount = 0;
        let incorrectCount = 0;
        let unansweredCount = 0;

        for (const item of mockTest.questions) {
            const question = item.question;

            if (!question) {
                continue;
            }

            const selectedAnswer = item.selectedAnswer || null;
            const isCorrect = Boolean(item.isCorrect);
            const unanswered = !selectedAnswer;

            if (unanswered) {
                unansweredCount++;
            } else if (isCorrect) {
                correctCount++;
            } else {
                incorrectCount++;
            }

            const skill = question.skill || "General";
            const topic = question.topic || "General";

            if (!skillStats[skill]) {
                skillStats[skill] = {
                    total: 0,
                    correct: 0,
                    percentage: 0
                };
            }

            if (!topicStats[topic]) {
                topicStats[topic] = {
                    total: 0,
                    correct: 0,
                    percentage: 0
                };
            }

            skillStats[skill].total++;
            topicStats[topic].total++;

            if (isCorrect) {
                skillStats[skill].correct++;
                topicStats[topic].correct++;
            }

            questionReview.push({
                questionId: question._id,
                question: question.question,
                options: question.options || [],
                selectedAnswer,
                correctAnswer: question.correctAnswer,
                explanation: question.explanation || "",
                isCorrect,
                unanswered
            });
        }

        for (const stats of Object.values(skillStats)) {
            stats.percentage = Math.round(
                (stats.correct / stats.total) * 100
            );
        }

        for (const stats of Object.values(topicStats)) {
            stats.percentage = Math.round(
                (stats.correct / stats.total) * 100
            );
        }

        const weakSkills = Object.entries(skillStats)
            .filter(([, stats]) => stats.percentage < 60)
            .map(([skill]) => skill);

        const weakTopics = Object.entries(topicStats)
            .filter(([, stats]) => stats.percentage < 60)
            .map(([topic]) => topic);

        return res.status(200).json({
            result: {
                testId: mockTest._id,
                title: mockTest.title,
                score: mockTest.score,
                totalPoints: mockTest.totalPoints,
                percentage: mockTest.percentage,
                totalQuestions: mockTest.totalQuestions,
                correctCount,
                incorrectCount,
                unansweredCount,
                skillStats,
                topicStats,
                weakSkills,
                weakTopics,
                questionReview,
                submittedAt: mockTest.submittedAt
            }
        });

    } catch (error) {
        console.error("Get mock test result error:", error);

        return res.status(500).json({
            message: "Failed to fetch mock test result"
        });
    }
});


/*
====================================================
GET MOCK TEST HISTORY
GET /api/mock-tests/history
====================================================
*/

router.get("/history", authMiddleware, async (req, res) => {
    try {
        const tests = await MockTest.find({
            user: req.userId
        })
            .populate("opportunity")
            .sort({ createdAt: -1 });

        const completedTests = tests.filter(
            test => test.status === "Completed"
        );

        const scores = completedTests.map(
            test => test.percentage
        );

        const bestScore = scores.length
            ? Math.max(...scores)
            : 0;

        const averageScore = scores.length
            ? Math.round(
                scores.reduce((total, score) => total + score, 0) /
                scores.length
            )
            : 0;

        return res.status(200).json({
            summary: {
                testsCompleted: completedTests.length,
                bestScore,
                averageScore
            },
            tests
        });

    } catch (error) {
        console.error("Mock test history error:", error);

        return res.status(500).json({
            message: "Failed to fetch mock test history"
        });
    }
});


module.exports = router;
