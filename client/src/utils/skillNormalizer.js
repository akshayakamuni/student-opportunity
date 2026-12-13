const SKILL_ALIASES = {
    // ==========================================
    // ARTIFICIAL INTELLIGENCE / ML
    // ==========================================

    "ai": "Artificial Intelligence",
    "artificial intelligence":
        "Artificial Intelligence",

    "ml": "Machine Learning",
    "m.l.": "Machine Learning",
    "machine learning":
        "Machine Learning",
    "machine-learning":
        "Machine Learning",

    "dl": "Deep Learning",
    "d.l.": "Deep Learning",
    "deep learning":
        "Deep Learning",
    "deep-learning":
        "Deep Learning",

    "nlp":
        "Natural Language Processing",

    "natural language processing":
        "Natural Language Processing",

    "natural-language-processing":
        "Natural Language Processing",

    "cv":
        "Computer Vision",

    "computer vision":
        "Computer Vision",

    "computer-vision":
        "Computer Vision",

    "xai":
        "Explainable AI",

    "explainable ai":
        "Explainable AI",

    // ==========================================
    // CORE COMPUTER SCIENCE
    // ==========================================

    "dsa":
        "Data Structures and Algorithms",

    "data structures":
        "Data Structures and Algorithms",

    "data structures and algorithms":
        "Data Structures and Algorithms",

    "data-structures-and-algorithms":
        "Data Structures and Algorithms",

    "oop":
        "Object Oriented Programming",

    "object oriented programming":
        "Object Oriented Programming",

    "object-oriented programming":
        "Object Oriented Programming",

    "dbms":
        "Database Management Systems",

    "database management systems":
        "Database Management Systems",

    "database-management-systems":
        "Database Management Systems",

    "os":
        "Operating Systems",

    "operating systems":
        "Operating Systems",

    "cn":
        "Computer Networks",

    "computer networks":
        "Computer Networks",

    // ==========================================
    // PROGRAMMING / WEB
    // ==========================================

    "js":
        "JavaScript",

    "javascript":
        "JavaScript",

    "ts":
        "TypeScript",

    "typescript":
        "TypeScript",

    "reactjs":
        "React",

    "react.js":
        "React",

    "react":
        "React",

    "nodejs":
        "Node.js",

    "node.js":
        "Node.js",

    "nextjs":
        "Next.js",

    "next.js":
        "Next.js",

    "html":
        "HTML",

    "html5":
        "HTML",

    "css":
        "CSS",

    "css3":
        "CSS",

    // ==========================================
    // ML FRAMEWORKS
    // ==========================================

    "tf":
        "TensorFlow",

    "tensorflow":
        "TensorFlow",

    "pytorch":
        "PyTorch",

    "sklearn":
        "Scikit-learn",

    "scikit learn":
        "Scikit-learn",

    "scikit-learn":
        "Scikit-learn",

    // ==========================================
    // DATABASES
    // ==========================================

    "sql":
        "SQL",

    "mysql":
        "MySQL",

    "mongo":
        "MongoDB",

    "mongodb":
        "MongoDB",

    "nosql":
        "NoSQL"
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
    "large language models": "Large Language Model",
    "generative ai": "Generative AI",
    "google cloud platform": "Google Cloud",
    "k8s": "Kubernetes",
    "rest api": "REST API",
    "rest apis": "REST API",
    "ci cd": "CI/CD"
});


/**
 * Convert one skill into canonical form.
 */
function normalizeSkill(skill) {
    if (
        skill === null ||
        skill === undefined
    ) {
        return "";
    }

    let cleaned = String(skill)
        .trim()
        .toLowerCase();

    if (!cleaned) {
        return "";
    }

    // Normalize separators.
    cleaned = cleaned
        .replace(/[_-]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    // Direct alias match.
    if (SKILL_ALIASES[cleaned]) {
        return SKILL_ALIASES[cleaned];
    }

    const punctuationFree = cleaned.replace(/[^a-z0-9]+/g, "");
    const punctuationAlias = Object.keys(SKILL_ALIASES).find(
        alias => alias.replace(/[^a-z0-9]+/g, "") === punctuationFree
    );

    if (punctuationAlias) {
        return SKILL_ALIASES[punctuationAlias];
    }

    // Handle things like:
    // "Machine Learning (ML)"
    // "Deep Learning (DL)"
    const withoutParentheses =
        cleaned
            .replace(
                /\([^)]*\)/g,
                ""
            )
            .replace(
                /\s+/g,
                " "
            )
            .trim();

    if (
        SKILL_ALIASES[
            withoutParentheses
        ]
    ) {
        return SKILL_ALIASES[
            withoutParentheses
        ];
    }

    // Preserve unknown skills,
    // but normalize capitalization.
    return cleaned
        .split(" ")
        .map(
            word =>
                word.charAt(0).toUpperCase() +
                word.slice(1)
        )
        .join(" ");
}


/**
 * Normalize an entire skill array.
 */
function normalizeSkills(
    skills
) {
    if (!Array.isArray(skills)) {
        return [];
    }

    return [
        ...new Set(
            skills
                .map(normalizeSkill)
                .filter(Boolean)
        )
    ];
}


/**
 * Check whether two skills mean the same thing.
 */
function skillsMatch(
    firstSkill,
    secondSkill
) {
    return (
        normalizeSkill(firstSkill) ===
        normalizeSkill(secondSkill)
    );
}


/**
 * Find matching skills between
 * user's skills and required skills.
 */
function getSkillGap(
    userSkills = [],
    requiredSkills = []
) {
    const normalizedUserSkills =
        normalizeSkills(userSkills);

    const normalizedRequiredSkills =
        normalizeSkills(requiredSkills);

    const userSkillSet =
        new Set(
            normalizedUserSkills
        );

    const matchedSkills =
        normalizedRequiredSkills.filter(
            skill =>
                userSkillSet.has(skill)
        );

    const missingSkills =
        normalizedRequiredSkills.filter(
            skill =>
                !userSkillSet.has(skill)
        );

    return {
        userSkills:
            normalizedUserSkills,

        requiredSkills:
            normalizedRequiredSkills,

        matchedSkills,

        missingSkills
    };
}


export {
    SKILL_ALIASES,
    normalizeSkill,
    normalizeSkills,
    skillsMatch,
    getSkillGap
};