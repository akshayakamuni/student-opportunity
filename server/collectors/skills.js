const SKILL_ALIASES = {
    "python": "Python",
    "python3": "Python",

    "java": "Java",

    "c++": "C++",
    "cpp": "C++",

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

    "sql": "SQL",

    "machine learning": "Machine Learning",
    "machine-learning": "Machine Learning",
    "ml": "Machine Learning",

    "deep learning": "Deep Learning",
    "deep-learning": "Deep Learning",
    "dl": "Deep Learning",

    "artificial intelligence": "Artificial Intelligence",
    "artificial-intelligence": "Artificial Intelligence",
    "ai": "Artificial Intelligence",

    "data science": "Data Science",
    "data-science": "Data Science",

    "data analytics": "Data Analytics",
    "data-analysis": "Data Analytics",

    "computer vision": "Computer Vision",
    "computer-vision": "Computer Vision",
    "cv": "Computer Vision",

    "natural language processing": "NLP",
    "natural-language-processing": "NLP",
    "nlp": "NLP",

    "cloud computing": "Cloud Computing",

    "amazon web services": "AWS",
    "aws": "AWS",

    "microsoft azure": "Azure",
    "azure": "Azure",

    "google cloud": "Google Cloud",
    "google cloud platform": "Google Cloud",
    "gcp": "Google Cloud",

    "cyber security": "Cybersecurity",
    "cybersecurity": "Cybersecurity",

    "blockchain": "Blockchain",

    "web3": "Web3",

    "flutter": "Flutter",

    "android": "Android",

    "ios": "iOS",

    "devops": "DevOps",

    "docker": "Docker",

    "kubernetes": "Kubernetes",

    "generative ai": "Generative AI",
    "generative-ai": "Generative AI",

    "large language model": "LLM",
    "large language models": "LLM",
    "llm": "LLM",

    "git": "Git",
    "github": "GitHub"
};

const CANONICAL_SKILLS = [
    "Python",
    "Java",
    "C++",
    "JavaScript",
    "TypeScript",
    "React",
    "Node.js",
    "Express",
    "MongoDB",
    "SQL",
    "Machine Learning",
    "Deep Learning",
    "Artificial Intelligence",
    "Data Science",
    "Data Analytics",
    "Computer Vision",
    "NLP",
    "Cloud Computing",
    "AWS",
    "Azure",
    "Google Cloud",
    "Cybersecurity",
    "Blockchain",
    "Web3",
    "Flutter",
    "Android",
    "iOS",
    "DevOps",
    "Docker",
    "Kubernetes",
    "Generative AI",
    "LLM",
    "Git",
    "GitHub"
];

function normalizeSkill(skill) {
    if (!skill) {
        return null;
    }

    const cleanedSkill = String(skill)
        .replace(/\s+/g, " ")
        .trim();

    if (!cleanedSkill) {
        return null;
    }

    const key = cleanedSkill.toLowerCase();

    return (
        SKILL_ALIASES[key] ||
        cleanedSkill
    );
}

function normalizeSkills(skills) {
    if (!Array.isArray(skills)) {
        return [];
    }

    const normalizedSkills = skills
        .map(normalizeSkill)
        .filter(Boolean);

    return [...new Set(normalizedSkills)];
}

function extractSkillsFromText(text) {
    if (!text) {
        return [];
    }

    const lowerText = String(text)
        .toLowerCase();

    const foundSkills = [];

    for (const skill of CANONICAL_SKILLS) {
        const key = skill.toLowerCase();

        if (lowerText.includes(key)) {
            foundSkills.push(skill);
        }
    }

    for (const [alias, canonical] of Object.entries(
        SKILL_ALIASES
    )) {
        if (lowerText.includes(alias)) {
            foundSkills.push(canonical);
        }
    }

    return [
        ...new Set(foundSkills)
    ];
}

module.exports = {
    SKILL_ALIASES,
    CANONICAL_SKILLS,
    normalizeSkill,
    normalizeSkills,
    extractSkillsFromText
};