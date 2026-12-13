const SKILL_ALIASES = {
    "python": "Python",
    "python3": "Python",

    "javascript": "JavaScript",
    "js": "JavaScript",

    "typescript": "TypeScript",
    "ts": "TypeScript",

    "react": "React",
    "reactjs": "React",

    "node.js": "Node.js",
    "nodejs": "Node.js",

    "express": "Express",
    "express.js": "Express",

    "mongodb": "MongoDB",
    "mongo": "MongoDB",

    "machine learning": "Machine Learning",
    "ml": "Machine Learning",

    "deep learning": "Deep Learning",
    "dl": "Deep Learning",

    "artificial intelligence": "Artificial Intelligence",
    "ai": "Artificial Intelligence",

    "data science": "Data Science",
    "data analytics": "Data Analytics",

    "computer vision": "Computer Vision",
    "cv": "Computer Vision",

    "natural language processing": "NLP",
    "nlp": "NLP",

    "sql": "SQL",

    "amazon web services": "AWS",
    "aws": "AWS",

    "microsoft azure": "Azure",
    "azure": "Azure",

    "google cloud": "Google Cloud",
    "gcp": "Google Cloud",

    "docker": "Docker",
    "kubernetes": "Kubernetes",

    "cyber security": "Cybersecurity",
    "cybersecurity": "Cybersecurity"
};

function cleanText(value) {
    if (!value) {
        return null;
    }

    return String(value)
        .replace(/\s+/g, " ")
        .trim();
}

function normalizeSkill(skill) {
    if (!skill) {
        return null;
    }

    const cleaned = cleanText(skill);

    if (!cleaned) {
        return null;
    }

    const key = cleaned.toLowerCase();

    return SKILL_ALIASES[key] || cleaned;
}

function normalizeSkills(skills) {
    if (!Array.isArray(skills)) {
        return [];
    }

    const normalized = skills
        .map(normalizeSkill)
        .filter(Boolean);

    return [...new Set(normalized)];
}

function normalizeType(type) {
    if (!type) {
        return "Hackathon";
    }

    const value = type.toLowerCase().trim();

    if (value.includes("hackathon")) {
        return "Hackathon";
    }

    if (value.includes("intern")) {
        return "Internship";
    }

    if (
        value.includes("contest") ||
        value.includes("challenge")
    ) {
        return "Coding Contest";
    }

    if (value.includes("research")) {
        return "Research";
    }

    if (value.includes("scholar")) {
        return "Scholarship";
    }

    return type;
}

function normalizeLocation(location) {
    if (!location) {
        return null;
    }

    const value = location
        .toLowerCase()
        .trim();

    if (value.includes("online")) {
        return "Online";
    }

    if (value.includes("offline")) {
        return "Offline";
    }

    if (value.includes("hybrid")) {
        return "Hybrid";
    }

    return cleanText(location);
}

function normalizeParticipationMode(mode) {
    if (!mode) {
        return null;
    }

    const value = mode
        .toLowerCase()
        .trim();

    if (value.includes("individual")) {
        return "Individual";
    }

    if (value.includes("team")) {
        return "Team";
    }

    if (value.includes("both")) {
        return "Both";
    }

    return cleanText(mode);
}

function normalizeOrganization(organization) {
    return cleanText(organization);
}

function normalizeDate(date) {
    if (!date) {
        return null;
    }

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
        return null;
    }

    return parsed;
}

function normalizeOpportunity(opportunity) {
    return {
        title: cleanText(opportunity.title),

        organization:
            normalizeOrganization(
                opportunity.organization
            ) || "Unknown Organization",

        type:
            normalizeType(
                opportunity.type
            ),

        description:
            cleanText(
                opportunity.description
            ),

        requiredSkills:
            normalizeSkills(
                opportunity.requiredSkills
            ),

        eligibility:
            cleanText(
                opportunity.eligibility
            ),

        deadline:
            normalizeDate(
                opportunity.deadline
            ),

        applicationLink:
            cleanText(
                opportunity.applicationLink
            ),

        location:
            normalizeLocation(
                opportunity.location
            ),

        teamSize:
            cleanText(
                opportunity.teamSize
            ),

        participationMode:
            normalizeParticipationMode(
                opportunity.participationMode
            ),

        resources:
            Array.isArray(
                opportunity.resources
            )
                ? opportunity.resources
                : [],

        resourceIds:
            Array.isArray(
                opportunity.resourceIds
            )
                ? opportunity.resourceIds
                : [],

        source:
            cleanText(
                opportunity.source
            ),

        sourceUrl:
            cleanText(
                opportunity.sourceUrl
            ),

        status:
            opportunity.status === "Expired"
                ? "Expired"
                : opportunity.status === "Closed"
                    ? "Closed"
                    : "Active"
    };
}

module.exports = {
    cleanText,
    normalizeSkill,
    normalizeSkills,
    normalizeType,
    normalizeLocation,
    normalizeParticipationMode,
    normalizeDate,
    normalizeOpportunity
};