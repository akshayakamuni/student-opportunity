import {
    useEffect,
    useState
} from "react";

import {
    Link
} from "react-router-dom";

import {
    getAllPreparationPlans
} from "../services/preparationService";

function PreparationOverview() {
    const [
        plans,
        setPlans
    ] = useState([]);

    const [
        loading,
        setLoading
    ] = useState(true);

    const [
        error,
        setError
    ] = useState("");

    useEffect(() => {
        async function loadPlans() {
            try {
                const data =
                    await getAllPreparationPlans();

                setPlans(
                    data.preparations ||
                    []
                );
            } catch (error) {
                console.error(
                    "Failed to load preparation plans:",
                    error
                );

                setError(
                    error.response?.data?.message ||
                    "Failed to load preparation plans."
                );
            } finally {
                setLoading(false);
            }
        }

        loadPlans();
    }, []);

    if (loading) {
        return (
            <div className="loading-state">
                Loading preparation plans...
            </div>
        );
    }

    return (
        <div className="preparation-overview-page">

            <div className="page-header">

                <span className="section-kicker">
                    PREPARATION
                </span>

                <h1>
                    My Preparation
                </h1>

                <p>
                    Track your preparation plans,
                    readiness and progress for
                    different opportunities.
                </p>

            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {plans.length === 0 ? (

                <div className="preparation-dashboard-empty">

                    <div>
                        <h2>
                            No preparation plans yet
                        </h2>

                        <p>
                            Choose an opportunity and
                            generate a personalized roadmap.
                        </p>
                    </div>

                    <Link
                        to="/recommendations"
                        className="primary-button"
                    >
                        Find an Opportunity
                    </Link>

                </div>

            ) : (

                <div className="dashboard-preparation-list">

                    {plans.map(
                        plan => (
                            <article
                                key={
                                    plan._id
                                }
                                className="preparation-dashboard-card"
                            >

                                <div className="preparation-dashboard-header">

                                    <div>
                                        <h3>
                                            {
                                                plan
                                                    .opportunity
                                                    ?.title ||
                                                "Opportunity"
                                            }
                                        </h3>

                                        <span>
                                            {
                                                plan
                                                    .opportunity
                                                    ?.organization ||
                                                ""
                                            }
                                        </span>
                                    </div>

                                    <strong className="readiness-score-small">
                                        {
                                            plan.readinessScore
                                        }%
                                    </strong>

                                </div>

                                <div className="preparation-metrics">

                                    <div>
                                        <span>
                                            Skill Coverage
                                        </span>

                                        <strong>
                                            {
                                                plan.skillCoverage
                                            }%
                                        </strong>
                                    </div>

                                    <div>
                                        <span>
                                            Progress
                                        </span>

                                        <strong>
                                            {
                                                plan.overallProgress
                                            }%
                                        </strong>
                                    </div>

                                    <div>
                                        <span>
                                            Days Left
                                        </span>

                                        <strong>
                                            {
                                                plan.daysRemaining ??
                                                "N/A"
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="progress-bar">

                                    <div
                                        className="progress-bar-fill"
                                        style={{
                                            width:
                                                `${plan.overallProgress}%`
                                        }}
                                    />

                                </div>

                                <Link
                                    to={`/preparation/${plan.opportunity?._id}`}
                                >
                                    Continue Preparation →
                                </Link>

                            </article>
                        )
                    )}

                </div>

            )}

        </div>
    );
}

export default PreparationOverview;