import api from "./api";

export async function getProfile() {
    const response = await api.get(
        "/user/profile"
    );

    return response.data;
}

export async function updateProfile(
    data
) {
    const response = await api.put(
        "/user/profile",
        data
    );

    return response.data;
}

export async function uploadResume(
    file
) {
    if (!file) {
        throw new Error(
            "Resume file is required"
        );
    }

    const formData =
        new FormData();

    formData.append(
        "resume",
        file
    );

    const response = await api.post(
        "/user/resume",
        formData
    );

    return response.data;
}