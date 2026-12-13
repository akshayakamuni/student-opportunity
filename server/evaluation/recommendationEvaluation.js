const User = require("../models/User");
const Opportunity = require("../models/Opportunity");

const evaluationData =
    require("./evaluationData");

const {
    rankRecommendations
} = require("../recommendation/recommendationService");

/*
====================================================
PRECISION@K
====================================================
*/

function calculatePrecisionAtK(
    recommendations,
    relevantOpportunityIds,
    k
) {
    const topK =
        recommendations.slice(0, k);

    if (topK.length === 0) {
        return 0;
    }

    let relevantCount = 0;

    for (const recommendation of topK) {
        const id =
            recommendation.opportunityId.toString();

        if (
            relevantOpportunityIds.has(id)
        ) {
            relevantCount++;
        }
    }

    return relevantCount / topK.length;
}

/*
====================================================
EVALUATE ONE STUDENT
====================================================
*/

async function evaluateStudent(
    studentId,
    labels
) {
    const user =
        await User.findById(
            studentId
        );

    if (!user) {
        throw new Error(
            `Student not found: ${studentId}`
        );
    }

    const opportunities =
        await Opportunity.find({
            status: "Active"
        });

    const recommendations =
        rankRecommendations(
            user,
            opportunities
        );

    const relevantOpportunityIds =
        new Set(
            labels
                .filter(
                    item => item.relevant
                )
                .map(
                    item =>
                        item.opportunityId.toString()
                )
        );

    return calculatePrecisionAtK(
        recommendations,
        relevantOpportunityIds,
        5
    );
}

/*
====================================================
RUN EVALUATION
====================================================
*/

async function runEvaluation() {
    const groupedLabels = {};

    for (const item of evaluationData) {
        if (!groupedLabels[item.studentId]) {
            groupedLabels[item.studentId] = [];
        }

        groupedLabels[item.studentId].push(
            item
        );
    }

    const scores = [];

    for (
        const [studentId, labels]
        of Object.entries(groupedLabels)
    ) {
        const score =
            await evaluateStudent(
                studentId,
                labels
            );

        scores.push(score);

        console.log(
            `Student ${studentId} Precision@5: ${(score * 100).toFixed(2)}%`
        );
    }

    if (scores.length === 0) {
        console.log(
            "No evaluation data available."
        );

        return;
    }

    const averagePrecision =
        scores.reduce(
            (sum, score) =>
                sum + score,
            0
        ) / scores.length;

    console.log(
        `\nAverage Precision@5: ${(averagePrecision * 100).toFixed(2)}%`
    );
}

module.exports = {
    calculatePrecisionAtK,
    evaluateStudent,
    runEvaluation
};