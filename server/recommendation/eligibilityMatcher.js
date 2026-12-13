function normalizeText(value) {
    if (!value) {
        return "";
    }

    return String(value)
        .toLowerCase()
        .trim();
}

function calculateEligibilityMatch(
    user,
    opportunity
) {
    const eligibility =
        normalizeText(
            opportunity.eligibility
        );

    /*
    No eligibility information:
    don't penalize the opportunity.
    */
    if (!eligibility) {
        return {
            score: 1,
            reason: "Eligibility information not available"
        };
    }

    const year =
        user.year;

    if (!year) {
        return {
            score: 1,
            reason: "Student year not provided"
        };
    }

    /*
    Simple baseline:
    detect explicit year mentions.
    */

    const yearMatches =
        eligibility.match(
            /(?:1st|2nd|3rd|4th)\s*year|year\s*[1-4]/g
        );

    if (!yearMatches) {
        return {
            score: 1,
            reason: "No explicit year restriction found"
        };
    }

    const yearText =
        year === 1
            ? ["1st year", "year 1"]
            : year === 2
                ? ["2nd year", "year 2"]
                : year === 3
                    ? ["3rd year", "year 3"]
                    : ["4th year", "year 4"];

    const matches =
        yearText.some(text =>
            eligibility.includes(text)
        );

    return {
        score: matches ? 1 : 0,
        reason: matches
            ? "Student appears eligible by year"
            : "Student year does not match listed eligibility"
    };
}

module.exports = {
    calculateEligibilityMatch
};