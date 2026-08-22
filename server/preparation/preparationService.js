const User = require("../models/User");
const Opportunity = require("../models/Opportunity");
const Resource = require("../models/Resource");
const Preparation = require("../models/Preparation");

const {
    calculateSkillGap
} = require("./skillGapEngine");

const {
    buildPreparationPlan,
    calculateTotalPreparationDays
} = require("./preparationPlanner");

const {
    attachResourcesToPlan
} = require("./resourceMatcher");

/*
====================================================
GENERATE PREPARATION PLAN
====================================================
*/

async function generatePreparationPlan(
    userId,
    opportunityId
) {
    /*
    ================================================
    Find student
    ================================================
    */

    const user =
        await User.findById(userId);

    if (!user) {
        throw new Error(
            "User not found"
        );
    }

    /*
    ================================================
    Find opportunity
    ================================================
    */

    const opportunity =
        await Opportunity.findById(
            opportunityId
        );

    if (!opportunity) {
        throw new Error(
            "Opportunity not found"
        );
    }

    /*
    ================================================
    Calculate skill gap
    ================================================
    */

    const skillGap =
        calculateSkillGap(
            user.skills,
            opportunity.requiredSkills
        );

    /*
    ================================================
    Build preparation plan
    ================================================
    */

    let plan =
        buildPreparationPlan(
            skillGap.missingSkills
        );

    /*
    ================================================
    Find resources
    ================================================
    */

    const resources =
        await Resource.find();

    /*
    ================================================
    Attach resources
    ================================================
    */

    plan =
        attachResourcesToPlan(
            plan,
            resources
        );

    /*
    ================================================
    Calculate total preparation time
    ================================================
    */

    const totalPreparationDays =
        calculateTotalPreparationDays(
            plan
        );

    /*
    ================================================
    Create or update preparation
    ================================================
    */

    const preparation =
        await Preparation.findOneAndUpdate(
            {
                user: userId,
                opportunity: opportunityId
            },
            {
                user: userId,

                opportunity:
                    opportunityId,

                matchedSkills:
                    skillGap.matchedSkills,

                missingSkills:
                    skillGap.missingSkills,

                skillCoverage:
                    skillGap.coverage,

                plan,

                totalPreparationDays
            },
            {
                new: true,

                upsert: true,

                runValidators: true,

                setDefaultsOnInsert: true
            }
        );

    return preparation;
}

/*
====================================================
GET EXISTING PREPARATION PLAN
====================================================
*/

async function getPreparationPlan(
    userId,
    opportunityId
) {
    return Preparation.findOne({
        user: userId,
        opportunity: opportunityId
    })
        .populate("opportunity")
        .populate("user");
}

module.exports = {
    generatePreparationPlan,
    getPreparationPlan
};