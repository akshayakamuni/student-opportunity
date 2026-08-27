import {
    useLocation,
    useNavigate
} from "react-router-dom";

function MockTestResult() {
    const location =
        useLocation();

    const navigate =
        useNavigate();

    const result =
        location.state?.result;

    if (!result) {
        return (
            <div className="empty-state">

                <h2>
                    Result not available.
                </h2>

                <button
                    type="button"
                    onClick={() =>
                        navigate(
                            "/mock-tests"
                        )
                    }
                >
                    Back to Mock Tests
                </button>

            </div>
        );
    }

    return (
        <div className="mock-test-result-page">

            <div className="page-header">

                <h1>
                    Mock Test Result
                </h1>

            </div>

            <div className="result-summary">

                <div>
                    <span>
                        Score
                    </span>

                    <strong>
                        {result.score}/
                        {result.totalPoints}
                    </strong>
                </div>

                <div>
                    <span>
                        Percentage
                    </span>

                    <strong>
                        {result.percentage}%
                    </strong>
                </div>

            </div>

            <section>
                <h2>
                    Skill Performance
                </h2>

                <div className="performance-list">

                    {Object.entries(
                        result.skillStats ||
                        {}
                    ).map(
                        ([skill, stats]) => (
                            <article
                                key={skill}
                                className="performance-card"
                            >
                                <h3>
                                    {skill}
                                </h3>

                                <p>
                                    {
                                        stats.correct
                                    }{" "}
                                    /{" "}
                                    {
                                        stats.total
                                    }{" "}
                                    correct
                                </p>

                                <strong>
                                    {
                                        stats.percentage
                                    }%
                                </strong>
                            </article>
                        )
                    )}

                </div>
            </section>

            <section>
                <h2>
                    Topic Performance
                </h2>

                <div className="performance-list">

                    {Object.entries(
                        result.topicStats ||
                        {}
                    ).map(
                        ([topic, stats]) => (
                            <article
                                key={topic}
                                className="performance-card"
                            >
                                <h3>
                                    {topic}
                                </h3>

                                <p>
                                    {
                                        stats.correct
                                    }{" "}
                                    /{" "}
                                    {
                                        stats.total
                                    }{" "}
                                    correct
                                </p>

                                <strong>
                                    {
                                        stats.percentage
                                    }%
                                </strong>
                            </article>
                        )
                    )}

                </div>
            </section>

            <section>

                <h2>
                    Weak Skills
                </h2>

                {result.weakSkills?.length > 0 ? (
                    <div className="skills-list">

                        {result.weakSkills.map(
                            skill => (
                                <span
                                    key={skill}
                                    className="skill-badge missing"
                                >
                                    {skill}
                                </span>
                            )
                        )}

                    </div>
                ) : (
                    <p>
                        No weak skills detected.
                    </p>
                )}

            </section>

            <section>

                <h2>
                    Weak Topics
                </h2>

                {result.weakTopics?.length > 0 ? (
                    <div className="skills-list">

                        {result.weakTopics.map(
                            topic => (
                                <span
                                    key={topic}
                                    className="skill-badge missing"
                                >
                                    {topic}
                                </span>
                            )
                        )}

                    </div>
                ) : (
                    <p>
                        No weak topics detected.
                    </p>
                )}

            </section>

            <div className="result-actions">

                <button
                    type="button"
                    onClick={() =>
                        navigate(
                            "/mock-tests"
                        )
                    }
                >
                    Back to Mock Tests
                </button>

            </div>

        </div>
    );
}

export default MockTestResult;