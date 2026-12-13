function calculateDeadlineScore(deadline) {
    if (!deadline) {
        return {
            score: 0.5,
            daysRemaining: null
        };
    }

    const deadlineDate =
        new Date(deadline);

    if (
        Number.isNaN(
            deadlineDate.getTime()
        )
    ) {
        return {
            score: 0.5,
            daysRemaining: null
        };
    }

    const now = new Date();

    const millisecondsRemaining =
        deadlineDate.getTime() -
        now.getTime();

    const daysRemaining =
        millisecondsRemaining /
        (1000 * 60 * 60 * 24);

    /*
    Already expired
    */
    if (daysRemaining <= 0) {
        return {
            score: 0,
            daysRemaining: 0
        };
    }

    /*
    Keep deadline as a small
    relevance signal.

    More than 30 days:
    neutral.

    7-30 days:
    good.

    1-7 days:
    high urgency.

    But do not let urgency
    dominate the recommendation.
    */

    let score = 0.5;

    if (daysRemaining <= 7) {
        score = 1;
    } else if (daysRemaining <= 30) {
        score = 0.8;
    } else {
        score = 0.5;
    }

    return {
        score,
        daysRemaining:
            Math.ceil(daysRemaining)
    };
}

module.exports = {
    calculateDeadlineScore
};