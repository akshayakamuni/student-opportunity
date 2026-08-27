import {
    useEffect,
    useMemo,
    useState
} from "react";

import {
    getInterviewQuestions
} from "../services/interviewPrepService";

function InterviewPrep() {
    const [
        questions,
        setQuestions
    ] = useState([]);

    const [
        type,
        setType
    ] = useState("");

    const [
        skill,
        setSkill
    ] = useState("");

    const [
        difficulty,
        setDifficulty
    ] = useState("");

    const [
        loading,
        setLoading
    ] = useState(true);

    const [
        error,
        setError
    ] = useState("");

    const [
        openQuestion,
        setOpenQuestion
    ] = useState(null);

    const availableSkills =
        useMemo(() => {
            const skills =
                questions
                    .map(
                        question =>
                            question.skill
                    )
                    .filter(Boolean);

            return [
                ...new Set(skills)
            ].sort();
        }, [questions]);

    useEffect(() => {
        let cancelled = false;

        async function fetchQuestions() {
            try {
                const data =
                    await getInterviewQuestions();

                if (cancelled) {
                    return;
                }

                setQuestions(
                    data.questions || []
                );
            } catch (error) {
                if (cancelled) {
                    return;
                }

                console.error(
                    "Failed to load interview questions:",
                    error
                );

                setError(
                    error.response?.data?.message ||
                    "Failed to load interview questions."
                );
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        fetchQuestions();

        return () => {
            cancelled = true;
        };
    }, []);

    async function loadFilteredQuestions() {
        try {
            setLoading(true);
            setError("");

            const params = {};

            if (type) {
                params.type = type;
            }

            if (skill) {
                params.skill = skill;
            }

            if (difficulty) {
                params.difficulty =
                    difficulty;
            }

            const data =
                await getInterviewQuestions(
                    params
                );

            setQuestions(
                data.questions || []
            );
        } catch (error) {
            console.error(
                "Failed to filter interview questions:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to load interview questions."
            );
        } finally {
            setLoading(false);
        }
    }

    function handleSubmit(event) {
        event.preventDefault();

        loadFilteredQuestions();
    }

    function clearFilters() {
        setType("");
        setSkill("");
        setDifficulty("");

        /*
        Reload all questions asynchronously
        rather than synchronously updating
        state from the effect.
        */

        setTimeout(() => {
            loadFilteredQuestions();
        }, 0);
    }

    function toggleQuestion(id) {
        setOpenQuestion(
            current =>
                current === id
                    ? null
                    : id
        );
    }

    return (
        <div className="interview-prep-page">

            <div className="page-header">

                <span className="section-kicker">
                    PREPARE
                </span>

                <h1>
                    Interview Preparation
                </h1>

                <p>
                    Practice technical and HR
                    questions based on your skills.
                </p>

            </div>

            <section className="interview-filters">

                <form
                    onSubmit={
                        handleSubmit
                    }
                >

                    <select
                        value={type}
                        onChange={
                            event =>
                                setType(
                                    event.target
                                        .value
                                )
                        }
                    >
                        <option value="">
                            All Types
                        </option>

                        <option value="Technical">
                            Technical
                        </option>

                        <option value="HR">
                            HR
                        </option>
                    </select>

                    <select
                        value={skill}
                        onChange={
                            event =>
                                setSkill(
                                    event.target
                                        .value
                                )
                        }
                    >

                        <option value="">
                            All Skills
                        </option>

                        {availableSkills.map(
                            availableSkill => (
                                <option
                                    key={
                                        availableSkill
                                    }
                                    value={
                                        availableSkill
                                    }
                                >
                                    {
                                        availableSkill
                                    }
                                </option>
                            )
                        )}

                    </select>

                    <select
                        value={difficulty}
                        onChange={
                            event =>
                                setDifficulty(
                                    event.target
                                        .value
                                )
                        }
                    >

                        <option value="">
                            All Difficulties
                        </option>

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

                    <button
                        type="submit"
                    >
                        Apply Filters
                    </button>

                    <button
                        type="button"
                        onClick={
                            clearFilters
                        }
                    >
                        Clear
                    </button>

                </form>

            </section>

            {loading && (
                <div className="loading-state">
                    Loading interview questions...
                </div>
            )}

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {!loading &&
                !error &&
                questions.length === 0 && (
                    <div className="empty-state">
                        No interview questions found.
                    </div>
                )}

            {!loading &&
                !error &&
                questions.length > 0 && (

                    <div className="interview-question-list">

                        {questions.map(
                            question => (
                                <article
                                    key={
                                        question._id
                                    }
                                    className="interview-question-card"
                                >

                                    <div className="question-meta">

                                        <span>
                                            {
                                                question.type
                                            }
                                        </span>

                                        <span>
                                            {
                                                question.skill
                                            }
                                        </span>

                                        <span>
                                            {
                                                question.topic
                                            }
                                        </span>

                                        <span>
                                            {
                                                question.difficulty
                                            }
                                        </span>

                                    </div>

                                    <h2>
                                        {
                                            question.question
                                        }
                                    </h2>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            toggleQuestion(
                                                question._id
                                            )
                                        }
                                    >
                                        {openQuestion ===
                                        question._id
                                            ? "Hide Practice Prompt"
                                            : "Practice Question"}
                                    </button>

                                    {openQuestion ===
                                        question._id && (
                                        <div className="practice-panel">

                                            <h3>
                                                Your Answer
                                            </h3>

                                            <textarea
                                                rows="6"
                                                placeholder="Write your answer here..."
                                            />

                                        </div>
                                    )}

                                </article>
                            )
                        )}

                    </div>
                )}

        </div>
    );
}

export default InterviewPrep;