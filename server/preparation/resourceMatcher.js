function normalizeSkill(skill) {
    if (!skill) {
        return "";
    }

    return String(skill)
        .trim()
        .toLowerCase();
}

function findResourcesForSkill(
    skill,
    resources
) {
    const normalizedSkill =
        normalizeSkill(skill);

    if (!normalizedSkill) {
        return [];
    }

    if (!Array.isArray(resources)) {
        return [];
    }

    return resources.filter(resource => {
        const resourceSkill =
            normalizeSkill(
                resource.skill
            );

        const resourceTopic =
            normalizeSkill(
                resource.topic
            );

        return (
            resourceSkill ===
                normalizedSkill ||
            resourceTopic ===
                normalizedSkill
        );
    });
}

function attachResourcesToPlan(
    plan,
    resources
) {
    if (!Array.isArray(plan)) {
        return [];
    }

    return plan.map(item => {
        const matchedResources =
            findResourcesForSkill(
                item.skill,
                resources
            );

        return {
            ...item,

            resources:
                matchedResources.map(
                    resource => ({
                        id:
                            resource._id,

                        title:
                            resource.title,

                        topic:
                            resource.topic,

                        skill:
                            resource.skill,

                        type:
                            resource.type,

                        url:
                            resource.url,

                        description:
                            resource.description
                    })
                )
        };
    });
}

module.exports = {
    findResourcesForSkill,
    attachResourcesToPlan
};