
import api from "./api";

/*
====================================================
GENERATE MOCK TEST
====================================================
*/

export async function generateMockTest(data) {
    const response = await api.post(
        "/mock-tests",
        data
    );

    return response.data;
}


/*
====================================================
SUBMIT MOCK TEST
====================================================
*/

export async function submitMockTest(testId, answers) {
    const response = await api.post(
        `/mock-tests/${testId}/submit`,
        { answers }
    );

    return response.data;
}


/*
====================================================
GET MOCK TEST HISTORY
====================================================
*/

export async function getMockTestHistory() {
    const response = await api.get(
        "/mock-tests/history"
    );

    return response.data;
}


/*
====================================================
GET SAVED MOCK TEST RESULT
====================================================
*/

export async function getMockTestResult(testId) {
    const response = await api.get(
        `/mock-tests/${testId}/result`
    );

    return response.data;
}
