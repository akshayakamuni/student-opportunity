function tokenize(text) {
    if (
        text === null ||
        text === undefined
    ) {
        return [];
    }

    return String(text)
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter(Boolean);
}

function buildTermFrequency(tokens) {
    const frequency = {};

    for (const token of tokens) {
        frequency[token] =
            (frequency[token] || 0) + 1;
    }

    return frequency;
}

function buildVocabulary(
    documents
) {
    const vocabulary = new Set();

    for (const tokens of documents) {
        for (const token of tokens) {
            vocabulary.add(token);
        }
    }

    return [...vocabulary];
}

function calculateDocumentFrequency(
    token,
    documents
) {
    let count = 0;

    for (const tokens of documents) {
        if (
            tokens.includes(token)
        ) {
            count++;
        }
    }

    return count;
}

function calculateIdf(
    token,
    documents
) {
    const totalDocuments =
        documents.length;

    const documentFrequency =
        calculateDocumentFrequency(
            token,
            documents
        );

    /*
    Smooth IDF:
        log((N + 1) / (df + 1)) + 1

    This avoids division by zero and
    keeps every IDF positive.
    */

    return (
        Math.log(
            (totalDocuments + 1) /
            (documentFrequency + 1)
        ) + 1
    );
}

function buildTfIdfVector(
    tokens,
    vocabulary,
    documents
) {
    const termFrequency =
        buildTermFrequency(tokens);

    const vector = {};

    for (const term of vocabulary) {
        const frequency =
            termFrequency[term] || 0;

        /*
        Raw term frequency.
        */

        const tf = frequency;

        const idf =
            calculateIdf(
                term,
                documents
            );

        vector[term] =
            tf * idf;
    }

    return vector;
}

function cosineSimilarity(
    vectorA,
    vectorB,
    vocabulary
) {
    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    for (const term of vocabulary) {
        const valueA =
            vectorA[term] || 0;

        const valueB =
            vectorB[term] || 0;

        dotProduct +=
            valueA * valueB;

        magnitudeA +=
            valueA * valueA;

        magnitudeB +=
            valueB * valueB;
    }

    /*
    Prevent division by zero.
    */

    if (
        magnitudeA === 0 ||
        magnitudeB === 0
    ) {
        return 0;
    }

    return (
        dotProduct /
        (
            Math.sqrt(magnitudeA) *
            Math.sqrt(magnitudeB)
        )
    );
}

function calculateTextSimilarity(
    textA,
    textB
) {
    const tokensA =
        tokenize(textA);

    const tokensB =
        tokenize(textB);

    /*
    No meaningful text.
    */

    if (
        tokensA.length === 0 ||
        tokensB.length === 0
    ) {
        return 0;
    }

    const documents = [
        tokensA,
        tokensB
    ];

    const vocabulary =
        buildVocabulary(
            documents
        );

    const vectorA =
        buildTfIdfVector(
            tokensA,
            vocabulary,
            documents
        );

    const vectorB =
        buildTfIdfVector(
            tokensB,
            vocabulary,
            documents
        );

    const similarity =
        cosineSimilarity(
            vectorA,
            vectorB,
            vocabulary
        );

    /*
    Numerical safety.
    */

    if (
        Number.isNaN(similarity) ||
        !Number.isFinite(similarity)
    ) {
        return 0;
    }

    return Math.max(
        0,
        Math.min(
            1,
            similarity
        )
    );
}

function buildTfIdfVectors(
    documents
) {
    const safeDocuments =
        Array.isArray(documents)
            ? documents
                .map(tokenize)
                .filter(
                    tokens =>
                        tokens.length > 0
                )
            : [];

    if (
        safeDocuments.length === 0
    ) {
        return [];
    }

    const vocabulary =
        buildVocabulary(
            safeDocuments
        );

    return safeDocuments.map(
        tokens =>
            buildTfIdfVector(
                tokens,
                vocabulary,
                safeDocuments
            )
    );
}

module.exports = {
    tokenize,
    buildTfIdfVectors,
    calculateTextSimilarity,
    cosineSimilarity
};