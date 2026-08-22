const Question = require("../models/Question");
const MockTest = require("../models/MockTest");

async function generateMockTest({
    userId,
    opportunityId = null,
    role = null,
    skill = null,
    difficulty = null,
    questionCount = 10,
    timeLimitMinutes = 30
}) {
    const filter = {};

    if (skill) {
        filter.skill = {
            $regex: `^${skill}$`,
            $options: "i"
        };
    }

    if (difficulty) {
        filter.difficulty = {
            $regex: `^${difficulty}$`,
            $options: "i"
        };
    }

    /*
    Only MCQs for the first mock-test version.
    */
    filter.type = "MCQ";

    let questions =
        await Question.find(filter);

    /*
    Shuffle questions so repeated tests
    aren't always identical.
    */
    questions = questions.sort(
        () => Math.random() - 0.5
    );

    questions =
        questions.slice(
            0,
            Math.min(
                Number(questionCount) || 10,
                50
            )
        );

    if (questions.length === 0) {
        throw new Error(
            "No matching questions found"
        );
    }

    const testQuestions =
        questions.map(question => ({
            question: question._id,
            selectedAnswer: null,
            isCorrect: false,
            pointsEarned: 0
        }));

    const totalPoints =
        questions.reduce(
            (total, question) =>
                total + question.points,
            0
        );

    const mockTest =
        await MockTest.create({
            user: userId,
            opportunity: opportunityId,
            title:
                role
                    ? `${role} Mock Test`
                    : "Technical Mock Test",
            role,
            questions: testQuestions,
            totalQuestions:
                questions.length,
            totalPoints,
            timeLimitMinutes,
            startedAt: new Date(),
            status: "In Progress"
        });

    /*
    Never send correctAnswer to the student.
    */
    const safeQuestions =
        questions.map(question => ({
            _id: question._id,
            question: question.question,
            type: question.type,
            skill: question.skill,
            topic: question.topic,
            difficulty: question.difficulty,
            options: question.options,
            points: question.points
        }));

    return {
        test: mockTest,
        questions: safeQuestions
    };
}

module.exports = {
    generateMockTest
};