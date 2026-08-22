function normalizeText(value) {
    if (!value) {
        return "";
    }

    return String(value)
        .trim()
        .toLowerCase();
}

function normalizeList(values) {
    if (!Array.isArray(values)) {
        return [];
    }

    return values
        .map(normalizeText)
        .filter(Boolean);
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

    const opportunityTitle =
        normalizeText(
            opportunity.title
        );

    const opportunityType =
        normalizeText(
            opportunity.type
        );

    const opportunityDescription =
        normalizeText(
            opportunity.description
        );

    const opportunityText = [
        opportunityTitle,
        opportunityType,
        opportunityDescription
    ]
        .filter(Boolean)
        .join(" ");

    let interestMatches = 0;

    for (const interest of interests) {
        if (
            opportunityText.includes(
                interest
            )
        ) {
            interestMatches++;
        }
    }

    let roleMatches = 0;

    for (const role of roles) {
        if (
            opportunityText.includes(
                role
            ) ||
            opportunityTitle.includes(
                role
            )
        ) {
            roleMatches++;
        }
    }

    const interestScore =
        interests.length > 0
            ? interestMatches / interests.length
            : 0;

    const roleScore =
        roles.length > 0
            ? roleMatches / roles.length
            : 0;

    /*
    Give equal importance to interests
    and preferred roles for this component.
    */

    let score = 0;

    if (
        interests.length > 0 &&
        roles.length > 0
    ) {
        score =
            (interestScore + roleScore) / 2;
    } else if (interests.length > 0) {
        score = interestScore;
    } else if (roles.length > 0) {
        score = roleScore;
    }

    return {
        score,
        matchedInterests:
            interestMatches,
        matchedRoles:
            roleMatches
    };
}

module.exports = {
    calculatePreferenceMatch
};