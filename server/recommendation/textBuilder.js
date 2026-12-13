function buildStudentText(user) {
    const skills = Array.isArray(user.skills)
        ? user.skills
        : [];

    const interests = Array.isArray(user.interests)
        ? user.interests
        : [];

    const preferredRoles = Array.isArray(
        user.preferredRoles
    )
        ? user.preferredRoles
        : [];

    return [
        ...skills,
        ...interests,
        ...preferredRoles
    ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
}

function buildOpportunityText(opportunity) {
    const requiredSkills = Array.isArray(
        opportunity.requiredSkills
    )
        ? opportunity.requiredSkills
        : [];

    const parts = [
        ...requiredSkills,
        opportunity.title,
        opportunity.type,
        opportunity.description
    ];

    return parts
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
}

module.exports = {
    buildStudentText,
    buildOpportunityText
};