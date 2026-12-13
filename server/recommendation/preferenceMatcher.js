const {
    normalizeSkill
} = require("../utils/skillNormalizer");

function normalizeText(value) {
    return String(value || "")
        .trim()
        .toLowerCase();
}

function normalizeList(values) {
    return Array.isArray(values)
        ? values
            .map(value => String(value || "").trim())
            .filter(Boolean)
        : [];
}

function containsWholeOrNormalizedText(
    haystack,
    needle
) {
    const target =
        normalizeText(needle);

    if (!target) {
        return false;
    }

    if (
        haystack.includes(target)
    ) {
        return true;
    }

    const normalizedNeedle =
        normalizeText(
            normalizeSkill(needle)
        );

    return Boolean(
        normalizedNeedle &&
        haystack.includes(
            normalizedNeedle
        )
    );
}

function calculatePreferenceMatch(
    studentInterests,
    preferredRoles,
    opportunity
) {
    const interests =
        normalizeList(
            studentInterests
        );

    const roles =
        normalizeList(
            preferredRoles
        );

    const opportunityText = [
        opportunity.title,
        opportunity.type,
        opportunity.description,
        opportunity.organization
    ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

    const matchedInterests =
        interests.filter(
            interest =>
                containsWholeOrNormalizedText(
                    opportunityText,
                    interest
                )
        );

    const matchedRoles =
        roles.filter(
            role =>
                containsWholeOrNormalizedText(
                    opportunityText,
                    role
                )
        );

    const interestScore =
        interests.length > 0
            ? matchedInterests.length /
              interests.length
            : 0;

    const roleScore =
        roles.length > 0
            ? matchedRoles.length /
              roles.length
            : 0;

    let score = 0;

    if (
        interests.length > 0 &&
        roles.length > 0
    ) {
        score =
            (
                interestScore +
                roleScore
            ) / 2;
    } else if (
        interests.length > 0
    ) {
        score = interestScore;
    } else if (
        roles.length > 0
    ) {
        score = roleScore;
    }

    return {
        score,
        matchedInterests,
        matchedRoles
    };
}

module.exports = {
    calculatePreferenceMatch
};
