function clamp(value) {
    if (value < 0) {
        return 0;
    }

    if (value > 100) {
        return 100;
    }

    return value;
}

function calculateReadinessScore(
    skillCoverage,
    preparationProgress
) {
    const coverage =
        clamp(
            Number(skillCoverage) || 0
        );

    const progress =
        clamp(
            Number(preparationProgress) || 0
        );

    const readiness =
        (
            coverage * 0.40
        ) +
        (
            progress * 0.60
        );

    return Math.round(
        readiness
    );
}

module.exports = {
    calculateReadinessScore
};