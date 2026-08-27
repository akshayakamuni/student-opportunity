import api from "./api";

export async function generatePreparationPlan(
    opportunityId
) {
    const response =
        await api.post(
            `/preparation/${opportunityId}`
        );

    return response.data;
}

export async function getPreparationPlan(
    opportunityId
) {
    const response =
        await api.get(
            `/preparation/${opportunityId}`
        );

    return response.data;
}

export async function getAllPreparationPlans() {
    const response =
        await api.get(
            "/preparation"
        );

    return response.data;
}

export async function updatePreparationProgress(
    opportunityId,
    data
) {
    const response =
        await api.patch(
            `/preparation/${opportunityId}/progress`,
            data
        );

    return response.data;
}