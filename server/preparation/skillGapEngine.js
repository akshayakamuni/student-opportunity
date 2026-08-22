function normalizeSkill(skill) {
    if (!skill) {
        return "";
    }

    return String(skill)
        .trim()
        .toLowerCase();
}

function calculateSkillGap(
    studentSkills,
    requiredSkills
) {
    const studentSkillSet =
        new Set(
            (Array.isArray(studentSkills)
                ? studentSkills
                : []
            )
                .map(normalizeSkill)
                .filter(Boolean)
        );

    const skills =
        Array.isArray(requiredSkills)
            ? requiredSkills
            : [];

    const matchedSkills = [];
    const missingSkills = [];

    for (const skill of skills) {
        const normalized =
            normalizeSkill(skill);

        if (!normalized) {
            continue;
        }

        if (
            studentSkillSet.has(
                normalized
            )
        ) {
            matchedSkills.push(skill);
        } else {
            missingSkills.push(skill);
        }
    }

    const totalSkills =
        matchedSkills.length +
        missingSkills.length;

    const coverage =
        totalSkills > 0
            ? matchedSkills.length /
              totalSkills
            : 1;

    return {
        matchedSkills,
        missingSkills,

        totalSkills,

        coverage:
            Math.round(
                coverage * 100
            )
    };
}

module.exports = {
    calculateSkillGap
};