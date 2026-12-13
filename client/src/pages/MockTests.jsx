import {
    useEffect,
    useState
} from "react";

import {
    useNavigate
} from "react-router-dom";

import {
    generateMockTest,
    getMockTestHistory
} from "../services/mockTestService";

function MockTests() {
    const navigate =
        useNavigate();

    const [
        formData,
        setFormData
    ] = useState({
        role: "",
        skill: "",
        difficulty: "Medium",
        questionCount: 10,
        timeLimitMinutes: 30
    });

    const [
        history,
        setHistory
    ] = useState(null);

    const [
        loading,
        setLoading
    ] = useState(false);

    const [
        historyLoading,
        setHistoryLoading
    ] = useState(true);

    const [
        error,
        setError
    ] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function fetchHistory() {
            try {
                const data =
                    await getMockTestHistory();

                if (cancelled) {
                    return;
                }

                setHistory(data);
            } catch (error) {
                if (cancelled) {
                    return;
                }

                console.error(
                    "Failed to load mock test history:",
                    error
                );

                setError(
                    error.response?.data?.message ||
                    "Failed to load mock test history."
                );
            } finally {
                if (!cancelled) {
                    setHistoryLoading(false);
                }
            }
        }

        fetchHistory();

        return () => {
            cancelled = true;
        };
    }, []);

    function handleChange(event) {
        const {
            name,
            value
        } = event.target;

        setFormData(
            previous => ({
                ...previous,
                [name]: value
            })
        );
    }

    async function handleGenerate(
        event
    ) {
        event.preventDefault();

        try {
            setLoading(true);
            setError("");

            const data =
                await generateMockTest({
                    role:
                        formData.role ||
                        null,

                    skill:
                        formData.skill ||
                        null,

                    difficulty:
                        formData.difficulty,

                    questionCount:
                        Number(
                            formData.questionCount
                        ),

                    timeLimitMinutes:
                        Number(
                            formData.timeLimitMinutes
                        )
                });

            navigate(
                `/mock-tests/${data.test._id}`,
                {
                    state: {
                        test:
                            data.test,

                        questions:
                            data.questions
                    }
                }
            );
        } catch (error) {
            console.error(
                "Failed to generate mock test:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to generate mock test."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="mock-tests-page">

            <div className="page-header">

                <span className="section-kicker">
                    PRACTICE
                </span>

                <h1>
                    Mock Tests
                </h1>

                <p>
                    Practice technical questions
                    and identify weak skills.
                </p>

            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <section className="profile-card">

                <h2>
                    Generate a Mock Test
                </h2>

                <form
                    onSubmit={
                        handleGenerate
                    }
                    className="mock-test-generator-form"
                >

                    <div className="form-group">

                        <label>
                            Target Role
                        </label>

                        <input
                            name="role"
                            value={
                                formData.role
                            }
                            onChange={
                                handleChange
                            }
                            placeholder="ML Intern"
                        />

                    </div>

                    <div className="form-group">

                        <label>
                            Skill
                        </label>

                        <input
                            name="skill"
                            value={
                                formData.skill
                            }
                            onChange={
                                handleChange
                            }
                            placeholder="Machine Learning"
                        />

                    </div>

                    <div className="form-group">

                        <label>
                            Difficulty
                        </label>

                        <select
                            name="difficulty"
                            value={
                                formData.difficulty
                            }
                            onChange={
                                handleChange
                            }
                        >

                            <option value="Easy">
                                Easy
                            </option>

                            <option value="Medium">
                                Medium
                            </option>

                            <option value="Hard">
                                Hard
                            </option>

                        </select>

                    </div>

                    <div className="form-group">

                        <label>
                            Number of Questions
                        </label>

                        <input
                            name="questionCount"
                            type="number"
                            min="1"
                            max="50"
                            value={
                                formData.questionCount
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </div>

                    <div className="form-group">

                        <label>
                            Time Limit (minutes)
                        </label>

                        <input
                            name="timeLimitMinutes"
                            type="number"
                            min="1"
                            max="180"
                            value={
                                formData.timeLimitMinutes
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </div>

                    <button
                        type="submit"
                        disabled={
                            loading
                        }
                    >
                        {loading
                            ? "Generating..."
                            : "Generate Mock Test"}
                    </button>

                </form>

            </section>

            <section>

                <div className="section-header">

                    <div>

                        <span className="section-kicker">
                            HISTORY
                        </span>

                        <h2>
                            Test History
                        </h2>

                    </div>

                </div>

                {historyLoading ? (

                    <div className="loading-state">
                        Loading history...
                    </div>

                ) : (

                    <>

                        <div className="dashboard-stats">

                            <div className="stat-card">

                                <span>
                                    Tests Completed
                                </span>

                                <strong>
                                    {
                                        history
                                            ?.summary
                                            ?.testsCompleted ||
                                        0
                                    }
                                </strong>

                            </div>

                            <div className="stat-card">

                                <span>
                                    Best Score
                                </span>

                                <strong>
                                    {
                                        history
                                            ?.summary
                                            ?.bestScore ||
                                        0
                                    }%
                                </strong>

                            </div>

                            <div className="stat-card">

                                <span>
                                    Average Score
                                </span>

                                <strong>
                                    {
                                        history
                                            ?.summary
                                            ?.averageScore ||
                                        0
                                    }%
                                </strong>

                            </div>

                        </div>

                        {(
                            history?.tests ||
                            []
                        ).map(
                            test => (
                                <article
                                    key={
                                        test._id
                                    }
                                    className="test-history-card"
                                >

                                    <h3>
                                        {
                                            test.title
                                        }
                                    </h3>

                                    <p>
                                        Status:{" "}
                                        {
                                            test.status
                                        }
                                    </p>

                                    <p>
                                        Score:{" "}
                                        {
                                            test.percentage ||
                                            0
                                        }%
                                    </p>

                                    {test.status ===
                                        "Completed" && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigate(
                                                    `/mock-tests/${test._id}/result`
                                                )
                                            }
                                        >
                                            View Result
                                        </button>
                                    )}

                                </article>
                            )
                        )}

                    </>
                )}

            </section>

        </div>
    );
}

export default MockTests;