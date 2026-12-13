
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    getMockTestResult
} from "../services/mockTestService";


function MockTestResult() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        async function fetchResult() {
            try {
                setLoading(true);
                setError("");

                const response = await getMockTestResult(id);

                if (active) {
                    setResult(response.result);
                }

            } catch (err) {
                if (active) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load mock test result."
                    );
                }

            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        fetchResult();

        return () => {
            active = false;
        };
    }, [id]);


    if (loading) {
        return (
            <div className="mock-test-result-page">
                <div className="loading-state">
                    Loading your result...
                </div>
            </div>
        );
    }


    if (error || !result) {
        return (
            <div className="mock-test-result-page">
                <div className="empty-state">
                    <h2>Result unavailable</h2>
                    <p>{error || "No result found."}</p>

                    <button
                        type="button"
                        onClick={() => navigate("/mock-tests")}
                    >
                        Back to Mock Tests
                    </button>
                </div>
            </div>
        );
    }


    const percentage = Number(result.percentage || 0);


    return (
        <div className="mock-test-result-page">

            <header className="page-header">
                <span className="section-kicker">
                    PERFORMANCE REPORT
                </span>

                <h1>Mock Test Result</h1>

                <p>{result.title}</p>
            </header>


            {/* SCORE SUMMARY */}

            <section className="result-summary">

                <div>
                    <span>Total Score</span>
                    <strong>
                        {result.score}/{result.totalPoints}
                    </strong>
                </div>

                <div>
                    <span>Percentage</span>
                    <strong>{percentage}%</strong>
                </div>

                <div>
                    <span>Correct</span>
                    <strong>{result.correctCount}</strong>
                </div>

                <div>
                    <span>Incorrect</span>
                    <strong>{result.incorrectCount}</strong>
                </div>

                <div>
                    <span>Unanswered</span>
                    <strong>{result.unansweredCount}</strong>
                </div>

            </section>


            {/* SKILL PERFORMANCE */}

            <section>
                <h2>Skill Performance</h2>

                <div className="performance-list">

                    {Object.entries(result.skillStats || {}).map(
                        ([skill, stats]) => (
                            <article
                                key={skill}
                                className="performance-card"
                            >
                                <h3>{skill}</h3>

                                <p>
                                    {stats.correct} / {stats.total} correct
                                </p>

                                <strong>{stats.percentage}%</strong>

                                <div className="performance-progress">
                                    <div
                                        style={{
                                            width: `${stats.percentage}%`
                                        }}
                                    />
                                </div>
                            </article>
                        )
                    )}

                </div>
            </section>


            {/* TOPIC PERFORMANCE */}

            <section>
                <h2>Topic Performance</h2>

                <div className="performance-list">

                    {Object.entries(result.topicStats || {}).map(
                        ([topic, stats]) => (
                            <article
                                key={topic}
                                className="performance-card"
                            >
                                <h3>{topic}</h3>

                                <p>
                                    {stats.correct} / {stats.total} correct
                                </p>

                                <strong>{stats.percentage}%</strong>

                                <div className="performance-progress">
                                    <div
                                        style={{
                                            width: `${stats.percentage}%`
                                        }}
                                    />
                                </div>
                            </article>
                        )
                    )}

                </div>
            </section>


            {/* WEAK SKILLS */}

            <section>
                <h2>Weak Skills</h2>

                {result.weakSkills?.length > 0 ? (
                    <div className="skills-list">
                        {result.weakSkills.map(skill => (
                            <span
                                key={skill}
                                className="skill-badge missing"
                            >
                                {skill}
                            </span>
                        ))}
                    </div>
                ) : (
                    <p>No weak skills detected.</p>
                )}
            </section>


            {/* WEAK TOPICS */}

            <section>
                <h2>Weak Topics</h2>

                {result.weakTopics?.length > 0 ? (
                    <div className="skills-list">
                        {result.weakTopics.map(topic => (
                            <span
                                key={topic}
                                className="skill-badge missing"
                            >
                                {topic}
                            </span>
                        ))}
                    </div>
                ) : (
                    <p>No weak topics detected.</p>
                )}
            </section>


            {/* QUESTION-WISE REVIEW */}

            <section className="answer-review-section">
                <h2>Question-wise Review</h2>

                {(result.questionReview || []).map(
                    (item, index) => (
                        <article
                            key={String(item.questionId)}
                            className={`answer-review-card ${
                                item.unanswered
                                    ? "unanswered"
                                    : item.isCorrect
                                        ? "correct"
                                        : "incorrect"
                            }`}
                        >

                            <div className="answer-review-heading">
                                <h3>Question {index + 1}</h3>

                                <span>
                                    {item.unanswered
                                        ? "Unanswered"
                                        : item.isCorrect
                                            ? "Correct"
                                            : "Incorrect"}
                                </span>
                            </div>

                            <p className="review-question">
                                {item.question}
                            </p>

                            <p>
                                <strong>Your answer: </strong>
                                {item.selectedAnswer || "Not attempted"}
                            </p>

                            <p>
                                <strong>Correct answer: </strong>
                                {item.correctAnswer || "Not available"}
                            </p>

                            {item.explanation && (
                                <div className="answer-explanation">
                                    <strong>Explanation</strong>
                                    <p>{item.explanation}</p>
                                </div>
                            )}

                        </article>
                    )
                )}

            </section>


            <div className="result-actions">
                <button
                    type="button"
                    onClick={() => navigate("/mock-tests")}
                >
                    Back to Mock Tests
                </button>
            </div>

        </div>
    );
}

export default MockTestResult;
