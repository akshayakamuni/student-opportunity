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
AXIOS INSTANCE
==================================================
*/

const api = axios.create({
    baseURL: API_URL,

    headers: {
        "Content-Type": "application/json"
    }
});


/*
==================================================
ATTACH JWT TOKEN
==================================================
*/

api.interceptors.request.use(
    config => {

        const token =
            localStorage.getItem("token");

        if (token) {

            config.headers.Authorization =
                `Bearer ${token}`;
        }

        return config;
    },

    error => {
        return Promise.reject(error);
    }
);


/*
==================================================
REGISTER USER
==================================================
POST /api/auth/register
==================================================
*/

export async function registerUser(
    userData
) {

    const response =
        await api.post(
            "/auth/register",
            userData
        );

    return response.data;
}


/*
==================================================
LOGIN USER
==================================================
POST /api/auth/login
==================================================
*/

export async function loginUser(
    credentials
) {

    const response =
        await api.post(
            "/auth/login",
            credentials
        );

    return response.data;
}


/*
==================================================
CHECK USERNAME
==================================================
GET /api/auth/check-username
==================================================
*/

export async function checkUsername(
    username
) {

    const response =
        await api.get(
            "/auth/check-username",
            {
                params: {
                    username
                }
            }
        );

    return response.data;
}


/*
==================================================
VERIFY EMAIL
==================================================
GET /api/auth/verify-email
==================================================
*/

export async function verifyEmail(
    token
) {

    const response =
        await api.get(
            "/auth/verify-email",
            {
                params: {
                    token
                }
            }
        );

    return response.data;
}


/*
==================================================
RESEND VERIFICATION EMAIL
==================================================
POST /api/auth/resend-verification
==================================================
*/

export async function resendVerificationEmail(
    email
) {

    const response =
        await api.post(
            "/auth/resend-verification",
            {
                email
            }
        );

    return response.data;
}

export async function forgotPassword(email) {

    const response =
        await api.post(
            "/auth/forgot-password",
            {
                email
            }
        );

    return response.data;
}

export async function resetPassword(
    token,
    password
) {

    const response =
        await api.post(
            "/auth/reset-password",
            {
                token,
                password
            }
        );

    return response.data;
}


/*
==================================================
GET CURRENT USER
==================================================
GET /api/auth/me
==================================================
*/

export async function getCurrentUser() {

    const response =
        await api.get(
            "/auth/me"
        );

    return response.data;
}


/*
==================================================
LOGOUT USER
==================================================
*/

export function logoutUser() {

    localStorage.removeItem(
        "token"
    );

    localStorage.removeItem(
        "user"
    );
}


/*
==================================================
DEFAULT EXPORT
==================================================
*/

export default api;