function buildRecommendationExplanation(recommendation) {
    const parts = [];

    const matchedCount =
        recommendation.matchedSkills.length;

    const missingCount =
        recommendation.missingSkills.length;

    if (matchedCount > 0) {
        parts.push(
            `You match ${matchedCount} required skill${
                matchedCount === 1 ? "" : "s"
            }`
        );
    }

    if (missingCount > 0) {
        parts.push(
            `you are missing ${missingCount} required skill${
                missingCount === 1 ? "" : "s"
            }`
        );
    }

    if (
        recommendation.matchedInterests.length > 0
    ) {
        parts.push(
            "the opportunity aligns with your interests"
        );
    }

    if (
        recommendation.matchedRoles.length > 0
    ) {
        parts.push(
            "the role matches your preferred roles"
        );
    }

    if (
        recommendation.eligibilityReason
    ) {
        parts.push(
            recommendation.eligibilityReason
        );
    }

    if (
        recommendation.daysRemaining !== null &&
        recommendation.daysRemaining !== undefined
    ) {
        if (recommendation.daysRemaining <= 7) {
            parts.push(
                `the deadline is in ${recommendation.daysRemaining} day${
                    recommendation.daysRemaining === 1
                        ? ""
                        : "s"
                }`
            );
        }
    }

    if (parts.length === 0) {
        return "This opportunity has been ranked based on your profile similarity.";
    }

    return (
        `${recommendation.matchScore}% match: ` +
        parts.join(", ") +
        "."
    );
}

module.exports = {
    buildRecommendationExplanation
};