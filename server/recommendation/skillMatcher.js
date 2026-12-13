const {
    normalizeSkill
} = require("../utils/skillNormalizer");

function calculateSkillMatch(
    studentSkills,
    requiredSkills
) {
    const safeStudentSkills =
        Array.isArray(studentSkills)
            ? studentSkills
            : [];

    const safeRequiredSkills =
        Array.isArray(requiredSkills)
            ? requiredSkills
            : [];

    const studentSkillSet =
        new Set(
            safeStudentSkills
                .map(normalizeSkill)
                .filter(Boolean)
        );

    const matchedSkills = [];
    const missingSkills = [];

    for (
        const requiredSkill
        of safeRequiredSkills
    ) {
        const normalizedRequiredSkill =
            normalizeSkill(
                requiredSkill
            );

        if (!normalizedRequiredSkill) {
            continue;
        }

        if (
            studentSkillSet.has(
                normalizedRequiredSkill
            )
        ) {
            matchedSkills.push(
                requiredSkill
            );
        } else {
            missingSkills.push(
                requiredSkill
            );
        }
    }

    const totalRequired =
        matchedSkills.length +
        missingSkills.length;

    const score =
        totalRequired > 0
            ? matchedSkills.length /
              totalRequired
            : 0;

    return {
        score,

        matchedSkills,

        missingSkills,

        totalRequired
    };
}

module.exports = {
    calculateSkillMatch
};