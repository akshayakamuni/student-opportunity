import {
    useEffect,
    useState
} from "react";

import {
    useNavigate,
    useParams,
    Link
} from "react-router-dom";

import {
    getOpportunity,
    saveOpportunity,
    applyForOpportunity
} from "../services/opportunityService";

function OpportunityDetails() {
    const { id } =
        useParams();

    const navigate =
        useNavigate();

    const [
        opportunity,
        setOpportunity
    ] = useState(null);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    const [message, setMessage] =
        useState("");

    const [
        actionLoading,
        setActionLoading
    ] = useState(false);

    useEffect(() => {
        let cancelled = false;

        async function fetchOpportunity() {
            try {
                const data =
                    await getOpportunity(
                        id
                    );

                if (cancelled) {
                    return;
                }

                setOpportunity(
                    data.opportunity ||
                    data
                );
            } catch (error) {
                if (cancelled) {
                    return;
                }

                setError(
                    error.response?.data?.message ||
                    "Failed to load opportunity."
                );
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        fetchOpportunity();

        return () => {
            cancelled = true;
        };
    }, [id]);

    async function handleSave() {
        try {
            setActionLoading(true);
            setError("");
            setMessage("");

            const data =
                await saveOpportunity(
                    id
                );

            setMessage(
                data.message ||
                "Opportunity saved."
            );
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to save opportunity."
            );
        } finally {
            setActionLoading(false);
        }
    }

    async function handleApply() {
        try {
            setActionLoading(true);
            setError("");
            setMessage("");

            const data =
                await applyForOpportunity(
                    id
                );

            setMessage(
                data.message ||
                "Application submitted."
            );
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to apply."
            );
        } finally {
            setActionLoading(false);
        }
    }

    if (loading) {
        return (
            <div className="loading-state">
                Loading...
            </div>
        );
    }

    if (error && !opportunity) {
        return (
            <div className="error-message">
                {error}
            </div>
        );
    }

    if (!opportunity) {
        return (
            <div className="empty-state">
                Opportunity not found.
            </div>
        );
    }

    return (
        <div className="opportunity-details-page">

            <button
                type="button"
                onClick={() =>
                    navigate(-1)
                }
            >
                ← Back
            </button>

            {message && (
                <div className="success-message">
                    {message}
                </div>
            )}

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <header>

                <span className="opportunity-type">
                    {opportunity.type}
                </span>

                <h1>
                    {opportunity.title}
                </h1>

                <p className="organization">
                    {opportunity.organization}
                </p>

            </header>

            <section className="details-section">

                <h2>
                    About
                </h2>

                <p>
                    {
                        opportunity.description ||
                        "No description available."
                    }
                </p>

            </section>

            <section className="details-section">

                <h2>
                    Required Skills
                </h2>

                <div className="skills-list">

                    {(
                        opportunity.requiredSkills ||
                        []
                    ).map(
                        skill => (
                            <span
                                key={
                                    skill
                                }
                                className="skill-badge"
                            >
                                {skill}
                            </span>
                        )
                    )}

                </div>

            </section>

            <section className="details-section">

                <h2>
                    Eligibility
                </h2>

                <p>
                    {
                        opportunity.eligibility ||
                        "Not specified"
                    }
                </p>

            </section>

            <section className="details-section">

                <p>
                    Location:{" "}
                    {
                        opportunity.location ||
                        "Not specified"
                    }
                </p>

                <p>
                    Deadline:{" "}
                    {opportunity.deadline
                        ? new Date(
                            opportunity.deadline
                        ).toLocaleString()
                        : "Not specified"}
                </p>

                {opportunity.teamSize && (
                    <p>
                        Team Size:{" "}
                        {
                            opportunity.teamSize
                        }
                    </p>
                )}

            </section>

            <section className="details-actions">

                <button
                    type="button"
                    disabled={
                        actionLoading
                    }
                    onClick={
                        handleSave
                    }
                >
                    🔖 Save
                </button>

                <button
                    type="button"
                    disabled={
                        actionLoading
                    }
                    onClick={
                        handleApply
                    }
                >
                    Apply
                </button>

                {opportunity.applicationLink && (
                    <a
                        href={
                            opportunity.applicationLink
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Open Application
                    </a>
                )}

                <Link
                    to={`/preparation/${opportunity._id}`}
                >
                    Prepare for This
                </Link>

            </section>

        </div>
    );
}

export default OpportunityDetails;