import {
    useEffect,
    useState
} from "react";

import {
    useParams
} from "react-router-dom";

import {
    generatePreparationPlan,
    getPreparationPlan,
    updatePreparationProgress
} from "../services/preparationService";

import PreparationCard
    from "../components/PreparationCard";

function Preparation() {
    const {
        opportunityId
    } = useParams();

    const [
        preparation,
        setPreparation
    ] = useState(null);

    const [
        loading,
        setLoading
    ] = useState(true);

    const [
        generating,
        setGenerating
    ] = useState(false);

    const [
        error,
        setError
    ] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function fetchPreparation() {
            try {
                const data =
                    await getPreparationPlan(
                        opportunityId
                    );

                if (cancelled) {
                    return;
                }

                setPreparation(
                    data.preparation
                );
            } catch (error) {
                if (cancelled) {
                    return;
                }

                if (
                    error.response?.status !==
                    404
                ) {
                    setError(
                        error.response?.data?.message ||
                        "Failed to load preparation."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        fetchPreparation();

        return () => {
            cancelled = true;
        };
    }, [opportunityId]);

    async function handleGenerate() {
        try {
            setGenerating(true);
            setError("");

            const data =
                await generatePreparationPlan(
                    opportunityId
                );

            setPreparation(
                data.preparation
            );
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to generate preparation plan."
            );
        } finally {
            setGenerating(false);
        }
    }

    async function handleProgress(
        skill,
        progress
    ) {
        try {
            const data =
                await updatePreparationProgress(
                    opportunityId,
                    {
                        skill,
                        progress
                    }
                );

            setPreparation(
                data.preparation
            );
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to update progress."
            );
        }
    }

    if (loading) {
        return (
            <div className="loading-state">
                Loading preparation...
            </div>
        );
    }

    if (!preparation) {
        return (
            <div className="preparation-page">

                <div className="page-header">
                    <h1>
                        Preparation
                    </h1>

                    <p>
                        Build a personalized
                        roadmap for this opportunity.
                    </p>
                </div>

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                <button
                    type="button"
                    onClick={
                        handleGenerate
                    }
                    disabled={
                        generating
                    }
                >
                    {generating
                        ? "Generating..."
                        : "Generate Preparation Plan"}
                </button>

            </div>
        );
    }

    return (
        <div className="preparation-page">

            <div className="page-header">

                <span className="section-kicker">
                    PREPARATION
                </span>

                <h1>
                    Preparation Plan
                </h1>

                <p>
                    Follow your personalized roadmap
                    and improve readiness.
                </p>

            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <div className="preparation-summary">

                <div>
                    <span>
                        Skill Coverage
                    </span>

                    <strong>
                        {
                            preparation.skillCoverage
                        }%
                    </strong>
                </div>

                <div>
                    <span>
                        Progress
                    </span>

                    <strong>
                        {
                            preparation.overallProgress
                        }%
                    </strong>
                </div>

                <div>
                    <span>
                        Readiness
                    </span>

                    <strong>
                        {
                            preparation.readinessScore
                        }%
                    </strong>
                </div>

                <div>
                    <span>
                        Days Remaining
                    </span>

                    <strong>
                        {
                            preparation.daysRemaining ??
                            "N/A"
                        }
                    </strong>
                </div>

            </div>

            <section className="deadline-analysis">

                <h2>
                    Deadline Analysis
                </h2>

                <p>
                    Urgency:{" "}
                    {preparation.urgency}
                </p>

                <p>
                    Feasibility:{" "}
                    {
                        preparation.feasibility
                    }
                </p>

                <p>
                    {
                        preparation.deadlineMessage
                    }
                </p>

            </section>

            <section className="details-section">

                <h2>
                    Skill Gap
                </h2>

                <div className="skills-list">

                    {(preparation.matchedSkills || [])
                        .map(
                            skill => (
                                <span
                                    key={
                                        skill
                                    }
                                    className="skill-badge matched"
                                >
                                    ✓ {skill}
                                </span>
                            )
                        )}

                    {(preparation.missingSkills || [])
                        .map(
                            skill => (
                                <span
                                    key={
                                        skill
                                    }
                                    className="skill-badge missing"
                                >
                                    + {skill}
                                </span>
                            )
                        )}

                </div>

            </section>

            <section>

                <h2>
                    Preparation Roadmap
                </h2>

                <div className="preparation-list">

                    {(preparation.plan || [])
                        .map(
                            item => (
                                <PreparationCard
                                    key={
                                        item.skill
                                    }
                                    item={
                                        item
                                    }
                                    onProgressChange={
                                        handleProgress
                                    }
                                    disabled={
                                        generating
                                    }
                                />
                            )
                        )}

                </div>

            </section>

        </div>
    );
}

export default Preparation;