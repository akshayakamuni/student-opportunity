
const axios = require("axios");

const Question = require("../models/Question");
const MockTest = require("../models/MockTest");

const RAG_SERVICE_URL =
    process.env.RAG_SERVICE_URL || "http://127.0.0.1:8001";


/*
====================================================
HELPERS
====================================================
*/

function normalizeText(value) {
    return String(value || "").trim();
}

function normalizeDifficulty(value) {
    const allowed = ["Easy", "Medium", "Hard"];
    const match = allowed.find(
        item => item.toLowerCase() ===
            String(value || "").toLowerCase()
    );

    return match || "Medium";
}

function normalizeOptions(options) {
    if (!Array.isArray(options)) return [];

    return options
        .map(option => normalizeText(option))
        .filter(Boolean);
}


/*
====================================================
GENERATE QUESTIONS USING RAG
====================================================
*/

async function generateQuestionsFromRAG({
    topic,
    count,
    difficulty
}) {
    try {
        const response = await axios.post(
            `${RAG_SERVICE_URL}/generate`,
            {
                topic,
                count,
                difficulty
            },
            {
                timeout: 600000,
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );

        const generatedQuestions =
            response.data?.questions;

        if (
            !Array.isArray(generatedQuestions) ||
            generatedQuestions.length === 0
        ) {
            throw new Error(
                "RAG service did not return any questions."
            );
        }

        return {
            questions: generatedQuestions,
            sources: response.data.sources || []
        };

    } catch (error) {
        console.error(
            "RAG generation failed:",
            error.response?.data || error.message
        );

        const ragError = new Error(
            error.response?.data?.detail ||
            error.response?.data?.message ||
            "Unable to generate questions from the RAG service."
        );

        ragError.status = error.response?.status || 503;

        throw ragError;
    }
}


/*
====================================================
SAVE GENERATED QUESTIONS TO MONGODB
====================================================
*/

async function saveGeneratedQuestions({
    generatedQuestions,
    topic,
    skill,
    difficulty,
    sources
}) {
    const savedQuestions = [];

    for (const generated of generatedQuestions) {
        const questionText = normalizeText(
            generated.question
        );

        const options = normalizeOptions(
            generated.options
        );

        const correctAnswer = normalizeText(
            generated.correct_answer ||
            generated.correctAnswer
        );

        const explanation = normalizeText(
            generated.explanation
        );

        if (
            !questionText ||
            options.length !== 4 ||
            new Set(options).size !== 4 ||
            !options.includes(correctAnswer) ||
            !explanation
        ) {
            console.warn(
                "Skipping invalid generated question:",
                questionText
            );

            continue;
        }

        const question = await Question.create({
            question: questionText,
            type: "MCQ",
            skill: skill || topic,
            topic,
            difficulty,
            options,
            correctAnswer,
            explanation,
            tags: [topic, skill].filter(Boolean),
            source: sources.join(", ") || "Oppora RAG",
            points: 1
        });

        savedQuestions.push(question);
    }

    if (savedQuestions.length === 0) {
        throw new Error(
            "No valid questions could be saved."
        );
    }

    return savedQuestions;
}


/*
====================================================
GENERATE MOCK TEST
====================================================
*/

async function generateMockTest({
    userId,
    opportunityId = null,
    role = null,
    skill = null,
    difficulty = "Medium",
    questionCount = 5,
    timeLimitMinutes = 30
}) {
    if (!userId) {
        throw new Error("User ID is required.");
    }

    const count = Math.min(
        Math.max(Number(questionCount) || 5, 1),
        10
    );

    const timeLimit = Math.min(
        Math.max(Number(timeLimitMinutes) || 30, 1),
        180
    );

    const normalizedDifficulty =
        normalizeDifficulty(difficulty);

    const topic = normalizeText(
        skill || role || "General Interview"
    );

    /*
     * Generate questions from the local RAG service.
     */
    const ragResult = await generateQuestionsFromRAG({
        topic,
        count,
        difficulty: normalizedDifficulty
    });

    /*
     * Store the generated questions in the existing
     * Question collection so the existing scoring
     * service can use their MongoDB IDs.
     */
    const savedQuestions = await saveGeneratedQuestions({
        generatedQuestions: ragResult.questions,
        topic,
        skill: skill || topic,
        difficulty: normalizedDifficulty,
        sources: ragResult.sources
    });

    /*
     * Shuffle questions before creating the test.
     */
    const shuffledQuestions = [...savedQuestions]
        .sort(() => Math.random() - 0.5)
        .slice(0, count);

    /*
     * Create the mock test.
     *
     * Questions are stored as references so the
     * existing submission/scoring workflow can
     * retrieve the correct answers from Question.
     */
    const mockTest = await MockTest.create({
        user: userId,
        opportunity: opportunityId,
        title: `${role || topic} Mock Test`,
        questions: shuffledQuestions.map(question => ({
            question: question._id
        })),
        totalQuestions: shuffledQuestions.length,
        totalPoints: shuffledQuestions.length,
        timeLimitMinutes: timeLimit,
        status: "In Progress",
        score: 0,
        percentage: 0
    });

    /*
     * Never send correct answers to the frontend
     * before the test is submitted.
     */
    const safeQuestions = shuffledQuestions.map(
        (question, index) => ({
            _id: question._id,
            question: question.question,
            type: question.type,
            skill: question.skill,
            topic: question.topic,
            difficulty: question.difficulty,
            options: question.options,
            points: question.points,
            questionNumber: index + 1
        })
    );

    return {
        test: mockTest,
        questions: safeQuestions
    };
}


module.exports = {
    generateMockTest
};
