const express = require("express");

const Question =
    require("../models/Question");

const authMiddleware =
    require("../middleware/authMiddleware");

const adminMiddleware =
    require("../middleware/adminMiddleware");

const router = express.Router();

/*
====================================================
CREATE QUESTION
POST /api/questions
Admin only
====================================================
*/

router.post(
    "/",
    authMiddleware,
    adminMiddleware,
    async (req, res) => {
        try {
            const question =
                new Question(req.body);

            await question.save();

            res.status(201).json({
                message:
                    "Question created successfully",
                question
            });
        } catch (error) {
            res.status(500).json({
                message:
                    "Failed to create question",
                error: error.message
            });
        }
    }
);

/*
====================================================
GET QUESTIONS
GET /api/questions

Optional:
skill
topic
difficulty
type
====================================================
*/

router.get(
    "/",
    authMiddleware,
    async (req, res) => {
        try {
            const filter = {};

            if (req.query.skill) {
                filter.skill = {
                    $regex:
                        `^${req.query.skill}$`,
                    $options: "i"
                };
            }

            if (req.query.topic) {
                filter.topic = {
                    $regex:
                        `^${req.query.topic}$`,
                    $options: "i"
                };
            }

            if (req.query.difficulty) {
                filter.difficulty = {
                    $regex:
                        `^${req.query.difficulty}$`,
                    $options: "i"
                };
            }

            if (req.query.type) {
                filter.type = {
                    $regex:
                        `^${req.query.type}$`,
                    $options: "i"
                };
            }

            const questions =
                await Question.find(
                    filter
                );

            const safeQuestions =
                questions.map(
                    question => ({
                        _id:
                            question._id,

                        question:
                            question.question,

                        type:
                            question.type,

                        skill:
                            question.skill,

                        topic:
                            question.topic,

                        difficulty:
                            question.difficulty,

                        options:
                            question.options,

                        points:
                            question.points,

                        tags:
                            question.tags
                    })
                );

            res.status(200).json({
                questions:
                    safeQuestions
            });
        } catch (error) {
            res.status(500).json({
                message:
                    "Failed to fetch questions",
                error: error.message
            });
        }
    }
);

/*
====================================================
TECHNICAL INTERVIEW QUESTIONS
GET /api/questions/interview

Optional:
skill
difficulty
====================================================
*/

router.get(
    "/interview",
    authMiddleware,
    async (req, res) => {
        try {
            const filter = {
                type: {
                    $in: [
                        "Technical",
                        "HR"
                    ]
                }
            };

            if (req.query.skill) {
                filter.skill = {
                    $regex:
                        `^${req.query.skill}$`,
                    $options: "i"
                };
            }

            if (req.query.difficulty) {
                filter.difficulty = {
                    $regex:
                        `^${req.query.difficulty}$`,
                    $options: "i"
                };
            }

            const questions =
                await Question.find(
                    filter
                );

            const safeQuestions =
                questions.map(
                    question => ({
                        _id:
                            question._id,

                        question:
                            question.question,

                        type:
                            question.type,

                        skill:
                            question.skill,

                        topic:
                            question.topic,

                        difficulty:
                            question.difficulty,

                        tags:
                            question.tags
                    })
                );

            res.status(200).json({
                questions:
                    safeQuestions
            });
        } catch (error) {
            res.status(500).json({
                message:
                    "Failed to fetch interview questions",
                error: error.message
            });
        }
    }
);

module.exports = router;