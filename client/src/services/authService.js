import api from "./api";

export async function registerUser(userData) {
    const response = await api.post(
        "/auth/register",
        userData
    );

    return response.data;
}

export async function loginUser(credentials) {
    const response = await api.post(
        "/auth/login",
        credentials
    );

    return response.data;
}

export function logoutUser() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
}

export async function getCurrentUser() {
    const response = await api.get(
        "/user/profile"
    );

    return response.data;
}