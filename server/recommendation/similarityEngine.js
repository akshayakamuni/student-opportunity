const natural = require("natural");

function calculateCosineSimilarity(vectorA, vectorB) {
    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    for (let i = 0; i < vectorA.length; i++) {
        dotProduct += vectorA[i] * vectorB[i];
        magnitudeA += vectorA[i] * vectorA[i];
        magnitudeB += vectorB[i] * vectorB[i];
    }

    magnitudeA = Math.sqrt(magnitudeA);
    magnitudeB = Math.sqrt(magnitudeB);

    if (magnitudeA === 0 || magnitudeB === 0) {
        return 0;
    }

    return dotProduct / (magnitudeA * magnitudeB);
}

function buildVocabulary(documents) {
    const vocabulary = new Set();

    for (const document of documents) {
        const terms = document
            .toLowerCase()
            .split(/\s+/)
            .filter(Boolean);

        for (const term of terms) {
            vocabulary.add(term);
        }
    }

    return [...vocabulary];
}

function buildTfIdfVectors(documents) {
    const tfidf = new natural.TfIdf();

    documents.forEach(document => {
        tfidf.addDocument(document);
    });

    const vocabulary = buildVocabulary(documents);

    const vectors = documents.map((documentIndex) => {
        return vocabulary.map((term) => {
            return tfidf.tfidf(
                term,
                documentIndex
            );
        });
    });

    return vectors;
}

function calculateTextSimilarity(
    studentText,
    opportunityText
) {
    const documents = [
        studentText,
        opportunityText
    ];

    const vectors =
        buildTfIdfVectors(documents);

    return calculateCosineSimilarity(
        vectors[0],
        vectors[1]
    );
}

module.exports = {
    calculateCosineSimilarity,
    buildTfIdfVectors,
    calculateTextSimilarity
};