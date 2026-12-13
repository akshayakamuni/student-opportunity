import axios from "axios";


const API_URL =
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api";


const api =
    axios.create({
        baseURL:
            API_URL,

        headers: {
            "Content-Type":
                "application/json"
        }
    });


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
PROFILE
==================================================
*/

export async function getProfile() {

    const response =
        await api.get(
            "/users/profile"
        );

    return response.data;
}


export async function checkProfileUsername(
    username
) {

    const response =
        await api.get(
            "/users/check-username",
            {
                params: {
                    username
                }
            }
        );

    return response.data;
}


export async function updateProfile(
    profileData
) {

    const response =
        await api.put(
            "/users/profile",
            profileData
        );

    return response.data;
}


/*
==================================================
RESUME
==================================================
*/

export async function uploadResume(
    file
) {

    const formData =
        new FormData();

    formData.append(
        "resume",
        file
    );


    const response =
        await api.post(
            "/users/resume",
            formData,
            {
                headers: {
                    "Content-Type":
                        "multipart/form-data"
                }
            }
        );


    return response.data;
}


export async function downloadResume() {

    const response =
        await api.get(
            "/users/resume",
            {
                responseType:
                    "blob"
            }
        );


    return response.data;
}


export async function deleteResume() {

    const response =
        await api.delete(
            "/users/resume"
        );


    return response.data;
}


export default api;