function clampScore(score) {
    if (score < 0) {
        return 0;
    }

    if (score > 1) {
        return 1;
    }

    return score;
}

function calculateFinalScore({
    similarityScore,
    skillScore,
    preferenceScore,
    eligibilityScore,
    deadlineScore
}) {
    const weights = {
        similarity: 0.25,
        skills: 0.40,
        preferences: 0.20,
        eligibility: 0.10,
        deadline: 0.05
    };

    const similarity =
        clampScore(
            similarityScore
        );

    const skills =
        clampScore(
            skillScore
        );

    const preferences =
        clampScore(
            preferenceScore
        );

    const eligibility =
        clampScore(
            eligibilityScore
        );

    const deadline =
        clampScore(
            deadlineScore
        );

    const finalScore =
        (
            similarity *
            weights.similarity
        ) +
        (
            skills *
            weights.skills
        ) +
        (
            preferences *
            weights.preferences
        ) +
        (
            eligibility *
            weights.eligibility
        ) +
        (
            deadline *
            weights.deadline
        );

    return {
        score:
            Math.round(
                finalScore * 100
            ),

        breakdown: {
            similarity:
                Math.round(
                    similarity * 100
                ),

            skills:
                Math.round(
                    skills * 100
                ),

            preferences:
                Math.round(
                    preferences * 100
                ),

            eligibility:
                Math.round(
                    eligibility * 100
                ),

            deadline:
                Math.round(
                    deadline * 100
                )
        },

        weights: {
            similarity:
                weights.similarity * 100,

            skills:
                weights.skills * 100,

            preferences:
                weights.preferences * 100,

            eligibility:
                weights.eligibility * 100,

            deadline:
                weights.deadline * 100
        }
    };
}

module.exports = {
    calculateFinalScore
};