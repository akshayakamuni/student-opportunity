import api from "./api";

/*
====================================================
GET ALL OPPORTUNITIES
====================================================
*/

export async function getOpportunities(params = {}) {
    const response = await api.get(
        "/opportunities",
        {
            params
        }
    );

    return response.data;
}

/*
====================================================
GET ONE OPPORTUNITY
====================================================
*/

export async function getOpportunity(id) {
    const response = await api.get(
        `/opportunities/${id}`
    );

    return response.data;
}

/*
====================================================
SAVE OPPORTUNITY
====================================================
*/

export async function saveOpportunity(id) {
    const response = await api.post(
        `/opportunities/${id}/save`
    );

    return response.data;
}

/*
====================================================
APPLY FOR OPPORTUNITY
====================================================
*/

export async function applyForOpportunity(id) {
    const response = await api.put(
        `/opportunities/${id}/apply`
    );

    return response.data;
}

/*
====================================================
UPDATE APPLICATION STATUS
====================================================
*/

export async function updateApplicationStatus(
    id,
    data
) {
    const response = await api.put(
        `/opportunities/${id}/status`,
        data
    );

    return response.data;
}

/*
====================================================
GET MY APPLICATIONS
====================================================
*/

export async function getMyApplications() {
    const response = await api.get(
        "/opportunities/my-applications"
    );

    return response.data;
}