const {
    buildStudentText,
    buildOpportunityText
} = require("./textBuilder");

const {
    calculateTextSimilarity
} = require("./similarityEngine");

const {
    calculateSkillMatch
} = require("./skillMatcher");

const {
    calculatePreferenceMatch
} = require("./preferenceMatcher");

const {
    calculateEligibilityMatch
} = require("./eligibilityMatcher");

const {
    calculateDeadlineScore
} = require("./deadlineMatcher");

const {
    calculateFinalScore
} = require("./scoreEngine");

const {
    buildRecommendationExplanation
} = require("./explanationBuilder");


function generateRecommendation(
    user,
    opportunity
) {
    /*
    ================================================
    1. Build student and opportunity text
    ================================================
    */

    const studentText =
        buildStudentText(user);

    const opportunityText =
        buildOpportunityText(
            opportunity
        );


    /*
    ================================================
    2. TF-IDF + cosine similarity
    ================================================
    */

    const similarityScore =
        calculateTextSimilarity(
            studentText,
            opportunityText
        );


    /*
    ================================================
    3. Skill matching
    ================================================
    */

    const skillResult =
        calculateSkillMatch(
            user.skills,
            opportunity.requiredSkills
        );


    /*
    ================================================
    4. Interest + preferred-role matching
    ================================================
    */

    const preferenceResult =
        calculatePreferenceMatch(
            user.interests,
            user.preferredRoles,
            opportunity
        );


    /*
    ================================================
    5. Eligibility matching
    ================================================
    */

    const eligibilityResult =
        calculateEligibilityMatch(
            user,
            opportunity
        );


    /*
    ================================================
    6. Deadline relevance
    ================================================
    */

    const deadlineResult =
        calculateDeadlineScore(
            opportunity.deadline
        );


    /*
    ================================================
    7. Final weighted score
    ================================================
    */

    const scoreResult =
        calculateFinalScore({
            similarityScore,

            skillScore:
                skillResult.score,

            preferenceScore:
                preferenceResult.score,

            eligibilityScore:
                eligibilityResult.score,

            deadlineScore:
                deadlineResult.score
        });


    /*
    ================================================
    8. Build recommendation object
    ================================================
    */

    const recommendation = {
        opportunityId:
            opportunity._id,

        title:
            opportunity.title,

        organization:
            opportunity.organization,

        type:
            opportunity.type,

        deadline:
            opportunity.deadline,

        matchScore:
            scoreResult.score,

        breakdown: {
            similarity:
                scoreResult
                    .breakdown
                    .similarity,

            skills:
                scoreResult
                    .breakdown
                    .skills,

            preferences:
                scoreResult
                    .breakdown
                    .preferences,

            eligibility:
                scoreResult
                    .breakdown
                    .eligibility,

            deadline:
                scoreResult
                    .breakdown
                    .deadline
        },

        matchedSkills:
            skillResult.matchedSkills,

        missingSkills:
            skillResult.missingSkills,

        matchedInterests:
            preferenceResult
                .matchedInterests,

        matchedRoles:
            preferenceResult
                .matchedRoles,

        eligibilityReason:
            eligibilityResult.reason,

        daysRemaining:
            deadlineResult.daysRemaining
    };


    /*
    ================================================
    9. Human-readable explanation
    ================================================
    */

    recommendation.explanation =
        buildRecommendationExplanation(
            recommendation
        );


    return recommendation;
}


function rankRecommendations(
    user,
    opportunities
) {
    const recommendations =
        opportunities.map(
            opportunity =>
                generateRecommendation(
                    user,
                    opportunity
                )
        );


    /*
    Highest match first
    */

    recommendations.sort(
        (a, b) =>
            b.matchScore -
            a.matchScore
    );


    return recommendations;
}


module.exports = {
    generateRecommendation,
    rankRecommendations
};