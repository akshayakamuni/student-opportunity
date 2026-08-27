import api from "./api";

export async function getInterviewQuestions(
    params = {}
) {
    const response =
        await api.get(
            "/questions/interview",
            {
                params
            }
        );

    return response.data;
}