const SKILL_PLANS = {
    "python": {
        topics: [
            "Python syntax and data types",
            "Functions and modules",
            "Object-oriented programming",
            "File handling and exceptions",
            "NumPy and Pandas basics"
        ],
        estimatedDays: 5
    },

    "javascript": {
        topics: [
            "JavaScript fundamentals",
            "Functions and ES6",
            "Arrays and objects",
            "Asynchronous JavaScript",
            "DOM and API basics"
        ],
        estimatedDays: 5
    },

    "react": {
        topics: [
            "Components and JSX",
            "Props and state",
            "Hooks",
            "Routing",
            "API integration"
        ],
        estimatedDays: 5
    },

    "machine learning": {
        topics: [
            "Supervised and unsupervised learning",
            "Regression",
            "Classification",
            "Feature engineering",
            "Model evaluation"
        ],
        estimatedDays: 7
    },

    "deep learning": {
        topics: [
            "Neural network fundamentals",
            "Forward and backward propagation",
            "Activation functions",
            "CNNs",
            "Model training and evaluation"
        ],
        estimatedDays: 7
    },

    "artificial intelligence": {
        topics: [
            "Search and optimization",
            "Knowledge representation",
            "Reasoning",
            "Machine learning basics",
            "AI problem solving"
        ],
        estimatedDays: 6
    },

    "sql": {
        topics: [
            "SELECT and filtering",
            "Joins",
            "Grouping and aggregation",
            "Subqueries",
            "Window functions"
        ],
        estimatedDays: 5
    },

    "mongodb": {
        topics: [
            "Documents and collections",
            "CRUD operations",
            "Queries and filters",
            "Indexes",
            "Aggregation"
        ],
        estimatedDays: 4
    },

    "docker": {
        topics: [
            "Images and containers",
            "Dockerfile",
            "Docker Compose",
            "Volumes and networking",
            "Container deployment"
        ],
        estimatedDays: 4
    },

    "kubernetes": {
        topics: [
            "Pods",
            "Deployments",
            "Services",
            "ConfigMaps and Secrets",
            "Basic cluster management"
        ],
        estimatedDays: 5
    },

    "aws": {
        topics: [
            "AWS fundamentals",
            "EC2",
            "S3",
            "IAM",
            "Basic deployment"
        ],
        estimatedDays: 5
    },

    "cybersecurity": {
        topics: [
            "Security fundamentals",
            "Authentication and authorization",
            "Network security",
            "Common vulnerabilities",
            "Secure coding practices"
        ],
        estimatedDays: 6
    },

    "computer vision": {
        topics: [
            "Image processing basics",
            "CNN fundamentals",
            "Image classification",
            "Object detection",
            "Model evaluation"
        ],
        estimatedDays: 7
    },

    "nlp": {
        topics: [
            "Text preprocessing",
            "Tokenization",
            "TF-IDF",
            "Embeddings",
            "Text classification"
        ],
        estimatedDays: 6
    }
};

function normalizeSkill(skill) {
    if (!skill) {
        return "";
    }

    return String(skill)
        .trim()
        .toLowerCase();
}

function buildPreparationPlan(
    missingSkills
) {
    const skills =
        Array.isArray(missingSkills)
            ? missingSkills
            : [];

    const plan = [];

    for (const skill of skills) {
        const normalizedSkill =
            normalizeSkill(skill);

        const skillPlan =
            SKILL_PLANS[
                normalizedSkill
            ];

        if (skillPlan) {
            plan.push({
                skill,

                topics:
                    skillPlan.topics,

                estimatedDays:
                    skillPlan.estimatedDays,

                status: "Not Started",

                progress: 0
            });
        } else {
            /*
            Fallback for skills for which
            we haven't created a detailed
            plan yet.
            */

            plan.push({
                skill,

                topics: [
                    `Learn ${skill} fundamentals`,
                    `Practice ${skill} concepts`,
                    `Build a small ${skill} project`
                ],

                estimatedDays: 3,

                status: "Not Started",

                progress: 0
            });
        }
    }

    return plan;
}

function calculateTotalPreparationDays(
    plan
) {
    return plan.reduce(
        (total, item) =>
            total +
            item.estimatedDays,
        0
    );
}

module.exports = {
    buildPreparationPlan,
    calculateTotalPreparationDays
};