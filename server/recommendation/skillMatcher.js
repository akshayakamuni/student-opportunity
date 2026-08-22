function normalizeSkill(skill) {
    if (!skill) {
        return "";
    }

    return String(skill)
        .trim()
        .toLowerCase();
}

function calculateSkillMatch(
    studentSkills,
    opportunitySkills
) {
    const studentSet = new Set(
        (Array.isArray(studentSkills)
            ? studentSkills
            : []
        )
            .map(normalizeSkill)
            .filter(Boolean)
    );

    const requiredSkills = (
        Array.isArray(opportunitySkills)
            ? opportunitySkills
            : []
    )
        .map(normalizeSkill)
        .filter(Boolean);

    if (
        requiredSkills.length === 0
    ) {
        return {
            score: 0,
            matchedSkills: [],
            missingSkills: []
        };
    }

    const matchedSkills = [];
    const missingSkills = [];

    for (
        const skill of requiredSkills
    ) {
        if (studentSet.has(skill)) {
            matchedSkills.push(skill);
        } else {
            missingSkills.push(skill);
        }
    }

    const score =
        matchedSkills.length /
        requiredSkills.length;

    return {
        score,
        matchedSkills,
        missingSkills
    };
}

module.exports = {
    calculateSkillMatch
};