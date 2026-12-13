
import axios from "axios";


/*
==================================================
API CONFIGURATION
==================================================
*/

const API_URL =
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api";


/*
==================================================
AXIOS
==================================================
*/

const api =
    axios.create({

        baseURL:
            API_URL,

        headers: {
            "Content-Type":
                "application/json"
        }

    });


/*
==================================================
AUTH TOKEN
==================================================
*/

api.interceptors.request.use(

    config => {

        const token =
            localStorage.getItem(
                "token"
            );


        if (token) {

            config.headers.Authorization =
                `Bearer ${token}`;

        }


        return config;
    },

    error =>
        Promise.reject(error)

);


/*
==================================================
GET OPPORTUNITIES
==================================================
*/

export async function getOpportunities(
    params = {}
) {

    const response =
        await api.get(
            "/opportunities",
            {
                params
            }
        );


    return response.data;
}


/*
==================================================
GET ONE OPPORTUNITY
==================================================
*/

export async function getOpportunity(
    id
) {

    const response =
        await api.get(
            `/opportunities/${id}`
        );


    return response.data;
}


/*
==================================================
SAVE OPPORTUNITY
==================================================
*/

export async function saveOpportunity(
    id
) {

    const response =
        await api.post(
            `/opportunities/${id}/save`
        );


    return response.data;
}


/*
==================================================
APPLY
==================================================
*/

export async function applyForOpportunity(
    id
) {

    const response =
        await api.put(
            `/opportunities/${id}/apply`
        );


    return response.data;
}


/*
==================================================
MY APPLICATIONS
==================================================
*/

export async function getMyApplications() {

    const response =
        await api.get(
            "/opportunities/my-applications"
        );


    return response.data;
}


/*
==================================================
UPDATE APPLICATION STATUS
==================================================
*/

export async function updateApplicationStatus(
    id,
    data
) {

    const response =
        await api.put(
            `/opportunities/${id}/status`,
            data
        );


    return response.data;
}


/*
==================================================
ADMIN - CREATE
==================================================
*/

export async function createOpportunity(
    data
) {

    const response =
        await api.post(
            "/opportunities",
            data
        );


    return response.data;
}


/*
==================================================
ADMIN - UPDATE
==================================================
*/

export async function updateOpportunity(
    id,
    data
) {

    const response =
        await api.put(
            `/opportunities/${id}`,
            data
        );


    return response.data;
}


/*
==================================================
ADMIN - CLOSE
==================================================
*/

export async function closeOpportunity(
    id
) {

    const response =
        await api.patch(
            `/opportunities/${id}/close`
        );


    return response.data;
}


/*
==================================================
ADMIN - DELETE
==================================================
*/

export async function deleteOpportunity(
    id
) {

    const response =
        await api.delete(
            `/opportunities/${id}`
        );


    return response.data;
}


/*
==================================================
UPDATE EXPIRED OPPORTUNITIES
==================================================
*/

export async function updateExpiredOpportunities() {

    const response =
        await api.put(
            "/opportunities/update-expired"
        );


    return response.data;
}


export default api;
