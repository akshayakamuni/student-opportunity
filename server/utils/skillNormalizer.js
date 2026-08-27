const SKILL_ALIASES = {
    ai: "Artificial Intelligence",
    "artificial intelligence": "Artificial Intelligence",
    ml: "Machine Learning",
    "m.l.": "Machine Learning",
    "machine learning": "Machine Learning",
    dl: "Deep Learning",
    "d.l.": "Deep Learning",
    "deep learning": "Deep Learning",
    nlp: "Natural Language Processing",
    "natural language processing": "Natural Language Processing",
    cv: "Computer Vision",
    "computer vision": "Computer Vision",
    xai: "Explainable AI",
    dsa: "Data Structures and Algorithms",
    "data structures and algorithms": "Data Structures and Algorithms",
    oop: "Object Oriented Programming",
    "object oriented programming": "Object Oriented Programming",
    dbms: "Database Management Systems",
    "database management systems": "Database Management Systems",
    os: "Operating Systems",
    "operating systems": "Operating Systems",
    cn: "Computer Networks",
    "computer networks": "Computer Networks",
    js: "JavaScript",
    javascript: "JavaScript",
    ts: "TypeScript",
    typescript: "TypeScript",
    react: "React",
    reactjs: "React",
    "react.js": "React",
    nodejs: "Node.js",
    "node.js": "Node.js",
    nextjs: "Next.js",
    "next.js": "Next.js",
    html: "HTML",
    html5: "HTML",
    css: "CSS",
    css3: "CSS",
    tf: "TensorFlow",
    tensorflow: "TensorFlow",
    pytorch: "PyTorch",
    sklearn: "Scikit-learn",
    "scikit learn": "Scikit-learn",
    sql: "SQL",
    mysql: "MySQL",
    mongo: "MongoDB",
    mongodb: "MongoDB",
    nosql: "NoSQL",
    aws: "AWS",
    "amazon web services": "AWS",
    azure: "Azure",
    gcp: "Google Cloud",
    "google cloud": "Google Cloud",
    docker: "Docker",
    k8s: "Kubernetes",
    kubernetes: "Kubernetes",
    llm: "Large Language Model",
    "large language model": "Large Language Model",
    "large language models": "Large Language Model",
    genai: "Generative AI",
    "gen ai": "Generative AI",
    "generative ai": "Generative AI",
    api: "API",
    rest: "REST API",
    graphql: "GraphQL",
    git: "Git",
    github: "GitHub",
    cicd: "CI/CD",
    "ci/cd": "CI/CD"
};

Object.assign(SKILL_ALIASES, {
    mls: "Machine Learning",
    dls: "Deep Learning",
    ais: "Artificial Intelligence",
    nlps: "Natural Language Processing",
    cvs: "Computer Vision",
    dsas: "Data Structures and Algorithms",
    oops: "Object Oriented Programming",
    dbmss: "Database Management Systems",
    jss: "JavaScript",
    tss: "TypeScript",
    "machine learnings": "Machine Learning",
    "deep learnings": "Deep Learning",
    "natural language processings": "Natural Language Processing",
    "computer visions": "Computer Vision",
    "data structure and algorithm": "Data Structures and Algorithms",
    "data structures and algorithm": "Data Structures and Algorithms",
    "google cloud platform": "Google Cloud",
    "rest api": "REST API",
    "rest apis": "REST API",
    "ci cd": "CI/CD"
});

function cleanSkill(value) {
    return String(value)
        .trim()
        .toLowerCase()
        .replace(/[_-]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function normalizeSkill(skill) {
    if (skill === null || skill === undefined) {
        return "";
    }

    const cleaned = cleanSkill(skill);
    if (!cleaned) {
        return "";
    }

    const withoutParentheses = cleaned
        .replace(/\([^)]*\)/g, "")
        .replace(/\s+/g, " ")
        .trim();

    const canonical = SKILL_ALIASES[cleaned] ||
        SKILL_ALIASES[withoutParentheses] ||
        Object.entries(SKILL_ALIASES).find(
            ([alias]) => alias.replace(/[^a-z0-9]+/g, "") ===
                cleaned.replace(/[^a-z0-9]+/g, "")
        )?.[1];

    if (canonical) {
        return canonical;
    }

    return cleaned
        .split(" ")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}

function normalizeSkills(skills) {
    if (!Array.isArray(skills)) {
        return [];
    }

    return [...new Set(skills.map(normalizeSkill).filter(Boolean))];
}

function extractSkillsFromText(text) {
    if (!text) {
        return [];
    }

    const source = String(text).toLowerCase();
    const foundSkills = [];

    for (const [alias, canonical] of Object.entries(SKILL_ALIASES)) {
        const escapedAlias = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const pattern = new RegExp(`(?<![a-z0-9])${escapedAlias}(?![a-z0-9])`, "i");

        if (pattern.test(source)) {
            foundSkills.push(canonical);
        }
    }

    return [...new Set(foundSkills)];
}

module.exports = {
    SKILL_ALIASES,
    normalizeSkill,
    normalizeSkills,
    extractSkillsFromText
};
