const MockTest = require("../models/MockTest");
const Question = require("../models/Question");

const {
    updatePreparationFromMockTest
} = require("../preparation/adaptivePreparationService");

async function submitMockTest(
    userId,
    testId,
    answers
) {
    const mockTest =
        await MockTest.findOne({
            _id: testId,
            user: userId
        });

    if (!mockTest) {
        throw new Error(
            "Mock test not found"
        );
    }

    if (
        mockTest.status === "Completed"
    ) {
        throw new Error(
            "Mock test already submitted"
        );
    }

    if (!Array.isArray(answers)) {
        throw new Error(
            "Answers must be an array"
        );
    }

    const questionIds =
        mockTest.questions.map(
            item => item.question
        );

    const questions =
        await Question.find({
            _id: {
                $in: questionIds
            }
        });

    const questionMap =
        new Map();

    for (const question of questions) {
        questionMap.set(
            question._id.toString(),
            question
        );
    }

    let totalScore = 0;

    const skillStats = {};
    const topicStats = {};

    for (
        const testQuestion
        of mockTest.questions
    ) {
        const question =
            questionMap.get(
                testQuestion.question.toString()
            );

        if (!question) {
            continue;
        }

        const submittedAnswer =
            answers.find(
                answer =>
                    answer.questionId ===
                    question._id.toString()
            );

        const selectedAnswer =
            submittedAnswer
                ? submittedAnswer.answer
                : null;

        const isCorrect =
            selectedAnswer !== null &&
            selectedAnswer ===
                question.correctAnswer;

        const pointsEarned =
            isCorrect
                ? question.points
                : 0;

        testQuestion.selectedAnswer =
            selectedAnswer;

        testQuestion.isCorrect =
            isCorrect;

        testQuestion.pointsEarned =
            pointsEarned;

        totalScore +=
            pointsEarned;

        /*
        Skill statistics
        */
        if (!skillStats[question.skill]) {
            skillStats[question.skill] = {
                total: 0,
                correct: 0,
                percentage: 0
            };
        }

        skillStats[
            question.skill
        ].total++;

        if (isCorrect) {
            skillStats[
                question.skill
            ].correct++;
        }

        /*
        Topic statistics
        */
        if (!topicStats[question.topic]) {
            topicStats[question.topic] = {
                total: 0,
                correct: 0,
                percentage: 0
            };
        }

        topicStats[
            question.topic
        ].total++;

        if (isCorrect) {
            topicStats[
                question.topic
            ].correct++;
        }
    }

    /*
    Calculate percentages
    */
    for (
        const skill of Object.keys(
            skillStats
        )
    ) {
        const stats =
            skillStats[skill];

        stats.percentage =
            Math.round(
                (
                    stats.correct /
                    stats.total
                ) * 100
            );
    }

    for (
        const topic of Object.keys(
            topicStats
        )
    ) {
        const stats =
            topicStats[topic];

        stats.percentage =
            Math.round(
                (
                    stats.correct /
                    stats.total
                ) * 100
            );
    }

    /*
    Overall percentage
    */
    const percentage =
        mockTest.totalPoints > 0
            ? Math.round(
                (
                    totalScore /
                    mockTest.totalPoints
                ) * 100
            )
            : 0;

    /*
    Weak areas
    */
    const weakSkills =
        Object.entries(
            skillStats
        )
            .filter(
                ([skill, stats]) =>
                    stats.percentage < 60
            )
            .map(
                ([skill]) => skill
            );

    const weakTopics =
        Object.entries(
            topicStats
        )
            .filter(
                ([topic, stats]) =>
                    stats.percentage < 60
            )
            .map(
                ([topic]) => topic
            );

    /*
    Save test result
    */
    mockTest.score =
        totalScore;

    mockTest.percentage =
        percentage;

    mockTest.submittedAt =
        new Date();

    mockTest.status =
        "Completed";

    await mockTest.save();

    /*
    Adaptive preparation update
    */
    let adaptivePreparation = null;

    if (
        mockTest.opportunity &&
        weakSkills.length > 0
    ) {
        try {
            adaptivePreparation =
                await updatePreparationFromMockTest(
                    userId,
                    mockTest.opportunity,
                    weakSkills
                );
        } catch (error) {
            /*
            A preparation-plan failure
            should not invalidate an already
            submitted mock test.
            */
            console.error(
                "Adaptive preparation update failed:",
                error.message
            );
        }
    }

    return {
        testId:
            mockTest._id,

        score:
            totalScore,

        totalPoints:
            mockTest.totalPoints,

        percentage,

        skillStats,

        topicStats,

        weakSkills,

        weakTopics,

        adaptivePreparation
    };
}

module.exports = {
    submitMockTest
};