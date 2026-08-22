const Preparation = require("../models/Preparation");
const Resource = require("../models/Resource");

const {
    buildPreparationPlan
} = require("./preparationPlanner");

const {
    attachResourcesToPlan
} = require("./resourceMatcher");

async function updatePreparationFromMockTest(
    userId,
    opportunityId,
    weakSkills
) {
    if (!Array.isArray(weakSkills)) {
        throw new Error(
            "Weak skills must be an array"
        );
    }

    const preparation =
        await Preparation.findOne({
            user: userId,
            opportunity: opportunityId
        });

    if (!preparation) {
        throw new Error(
            "Preparation plan not found"
        );
    }

    /*
    Existing missing skills
    */
    const existingMissingSkills = new Set(
        preparation.missingSkills.map(
            skill =>
                String(skill).toLowerCase()
        )
    );

    /*
    Add weak test skills to the
    student's missing-skill set.
    */
    for (const skill of weakSkills) {
        if (!skill) {
            continue;
        }

        existingMissingSkills.add(
            String(skill).toLowerCase()
        );
    }

    /*
    Reconstruct readable skill names.
    */
    const mergedSkills = [
        ...existingMissingSkills
    ].map(skill => {
        return skill
            .split(" ")
            .map(
                word =>
                    word.charAt(0).toUpperCase() +
                    word.slice(1)
            )
            .join(" ");
    });

    /*
    Create an updated preparation plan.
    */
    let plan =
        buildPreparationPlan(
            mergedSkills
        );

    const resources =
        await Resource.find();

    plan =
        attachResourcesToPlan(
            plan,
            resources
        );

    /*
    Preserve existing progress
    for skills that were already being studied.
    */
    for (const newItem of plan) {
        const existingItem =
            preparation.plan.find(
                oldItem =>
                    oldItem.skill.toLowerCase() ===
                    newItem.skill.toLowerCase()
            );

        if (existingItem) {
            newItem.progress =
                existingItem.progress;

            newItem.status =
                existingItem.status;
        }
    }

    preparation.missingSkills =
        mergedSkills;

    preparation.plan =
        plan;

    preparation.totalPreparationDays =
        plan.reduce(
            (total, item) =>
                total + item.estimatedDays,
            0
        );

    /*
    Recalculate overall progress.
    */
    if (plan.length === 0) {
        preparation.overallProgress = 100;
    } else {
        const totalProgress =
            plan.reduce(
                (total, item) =>
                    total + item.progress,
                0
            );

        preparation.overallProgress =
            Math.round(
                totalProgress /
                plan.length
            );
    }

    await preparation.save();

    return preparation;
}

module.exports = {
    updatePreparationFromMockTest
};