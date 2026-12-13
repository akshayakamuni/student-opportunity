function calculateDaysRemaining(deadline) {
    if (!deadline) {
        return null;
    }

    const deadlineDate = new Date(deadline);

    if (Number.isNaN(deadlineDate.getTime())) {
        return null;
    }

    const now = new Date();

    const difference =
        deadlineDate.getTime() -
        now.getTime();

    return Math.ceil(
        difference /
        (1000 * 60 * 60 * 24)
    );
}

function calculateDeadlinePlan(
    deadline,
    totalPreparationDays
) {
    const daysRemaining =
        calculateDaysRemaining(deadline);

    const preparationDays =
        Number(totalPreparationDays) || 0;

    // No deadline information
    if (daysRemaining === null) {
        return {
            daysRemaining: null,
            preparationDays,
            timeRatio: null,
            urgency: "Unknown",
            feasibility: "Unknown",
            message:
                "Deadline information is not available."
        };
    }

    // Already expired
    if (daysRemaining <= 0) {
        return {
            daysRemaining: 0,
            preparationDays,
            timeRatio: 0,
            urgency: "Expired",
            feasibility: "Not Feasible",
            message:
                "The opportunity deadline has passed."
        };
    }

    const timeRatio =
        preparationDays > 0
            ? daysRemaining /
              preparationDays
            : Infinity;

    let urgency;
    let feasibility;
    let message;

    /*
    ================================================
    URGENCY
    ================================================
    */

    if (daysRemaining <= 3) {
        urgency = "Critical";
    } else if (daysRemaining <= 7) {
        urgency = "High";
    } else if (daysRemaining <= 14) {
        urgency = "Medium";
    } else {
        urgency = "Low";
    }

    /*
    ================================================
    FEASIBILITY
    ================================================
    */

    if (preparationDays === 0) {
        feasibility = "Ready";
        message =
            "No additional preparation is required.";
    } else if (
        daysRemaining >= preparationDays
    ) {
        feasibility = "Good";
        message =
            "There is enough time to complete the estimated preparation.";
    } else if (
        daysRemaining >=
        preparationDays * 0.7
    ) {
        feasibility = "Tight";
        message =
            "The preparation timeline is tight. Prioritize the most important skills.";
    } else {
        feasibility = "Not Feasible";
        message =
            "The estimated preparation time is significantly longer than the time remaining.";
    }

    return {
        daysRemaining,
        preparationDays,

        timeRatio:
            Number.isFinite(timeRatio)
                ? Number(
                    timeRatio.toFixed(2)
                )
                : null,

        urgency,
        feasibility,
        message
    };
}

module.exports = {
    calculateDaysRemaining,
    calculateDeadlinePlan
};
