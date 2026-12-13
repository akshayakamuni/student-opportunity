import {
    useCallback,
    useEffect,
    useMemo,
    useState
} from "react";

import {
    useLocation,
    useNavigate,
    useParams
} from "react-router-dom";

import {
    submitMockTest
} from "../services/mockTestService";

function MockTest() {
    const { id } = useParams();

    const location =
        useLocation();

    const navigate =
        useNavigate();

    const test =
        location.state?.test;

    const stateQuestions =
        location.state?.questions;

    const questions =
        useMemo(
            () => stateQuestions || [],
            [stateQuestions]
        );

    const [
        answers,
        setAnswers
    ] = useState({});

    const [
        currentIndex,
        setCurrentIndex
    ] = useState(0);

    const [
        submitting,
        setSubmitting
    ] = useState(false);

    const [
        error,
        setError
    ] = useState("");

    const [
        timeRemaining,
        setTimeRemaining
    ] = useState(
        (test?.timeLimitMinutes || 30) *
        60
    );

    const handleSubmit =
        useCallback(
            async () => {
                if (submitting) {
                    return;
                }

                try {
                    setSubmitting(true);
                    setError("");

                    const formattedAnswers =
                        questions.map(
                            question => ({
                                questionId:
                                    question._id,

                                answer:
                                    answers[
                                        question._id
                                    ] || null
                            })
                        );

                    const data =
                        await submitMockTest(
                            id,
                            formattedAnswers
                        );

                    navigate(
                        `/mock-tests/${id}/result`,
                        {
                            state: {
                                result:
                                    data.result
                            }
                        }
                    );
                } catch (error) {
                    console.error(
                        "Failed to submit mock test:",
                        error
                    );

                    setError(
                        error.response?.data?.message ||
                        "Failed to submit mock test."
                    );

                    setSubmitting(false);
                }
            },
            [
                id,
                questions,
                answers,
                submitting,
                navigate
            ]
        );

    useEffect(() => {
        if (!test) {
            return undefined;
        }

        if (timeRemaining <= 0) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            handleSubmit();

            return undefined;
        }

        const timer =
            setInterval(() => {
                setTimeRemaining(
                    previous =>
                        previous - 1
                );
            }, 1000);

        return () => {
            clearInterval(timer);
        };
    }, [
        test,
        timeRemaining,
        handleSubmit
    ]);

    if (
        !test ||
        questions.length === 0
    ) {
        return (
            <div className="empty-state">
                <h2>
                    Mock test session not found.
                </h2>
            </div>
        );
    }

    const currentQuestion =
        questions[currentIndex];

    function formatTime(seconds) {
        const minutes =
            Math.floor(seconds / 60);

        const remaining =
            seconds % 60;

        return `${String(minutes).padStart(
            2,
            "0"
        )}:${String(remaining).padStart(
            2,
            "0"
        )}`;
    }

    function handleAnswer(answer) {
        setAnswers(previous => ({
            ...previous,
            [currentQuestion._id]:
                answer
        }));
    }

    function nextQuestion() {
        if (
            currentIndex <
            questions.length - 1
        ) {
            setCurrentIndex(
                previous =>
                    previous + 1
            );
        }
    }

    function previousQuestion() {
        if (currentIndex > 0) {
            setCurrentIndex(
                previous =>
                    previous - 1
            );
        }
    }

    return (
        <div className="mock-test-page">

            <div className="mock-test-header">

                <div>

                    <span className="section-kicker">
                        MOCK TEST
                    </span>

                    <h1>
                        {test.title}
                    </h1>

                    <p>
                        Question{" "}
                        {currentIndex + 1}{" "}
                        of{" "}
                        {questions.length}
                    </p>

                </div>

                <div className="timer">
                    ⏱{" "}
                    {formatTime(
                        timeRemaining
                    )}
                </div>

            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <section className="question-container">

                <div className="question-meta">

                    <span>
                        {currentQuestion.skill}
                    </span>

                    <span>
                        {currentQuestion.topic}
                    </span>

                    <span>
                        {currentQuestion.difficulty}
                    </span>

                </div>

                <h2>
                    {currentQuestion.question}
                </h2>

                <div className="question-options">

                    {(currentQuestion.options || [])
                        .map(option => (
                            <label
                                key={option}
                                className={
                                    answers[
                                        currentQuestion._id
                                    ] === option
                                        ? "option selected"
                                        : "option"
                                }
                            >

                                <input
                                    type="radio"
                                    name={
                                        currentQuestion._id
                                    }
                                    value={option}
                                    checked={
                                        answers[
                                            currentQuestion._id
                                        ] === option
                                    }
                                    onChange={() =>
                                        handleAnswer(
                                            option
                                        )
                                    }
                                />

                                <span>
                                    {option}
                                </span>

                            </label>
                        ))}

                </div>

            </section>

            <div className="mock-test-navigation">

                <button
                    type="button"
                    onClick={
                        previousQuestion
                    }
                    disabled={
                        currentIndex === 0
                    }
                >
                    Previous
                </button>

                {currentIndex <
                questions.length - 1 ? (

                    <button
                        type="button"
                        onClick={
                            nextQuestion
                        }
                    >
                        Next
                    </button>

                ) : (

                    <button
                        type="button"
                        onClick={
                            handleSubmit
                        }
                        disabled={
                            submitting
                        }
                    >
                        {submitting
                            ? "Submitting..."
                            : "Submit Test"}
                    </button>

                )}

            </div>

        </div>
    );
}

export default MockTest;