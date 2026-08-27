import api from "./api";

/*
====================================================
GET PERSONALIZED RECOMMENDATIONS
====================================================
*/

export async function getRecommendations(params = {}) {
    const response = await api.get(
        "/recommendations",
        {
            params
        }
    );

    return response.data;
}