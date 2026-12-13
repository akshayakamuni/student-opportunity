
import {
    useCallback,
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
    applyForOpportunity,
    getMyApplications
} from "../services/opportunityService";


function OpportunityDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [opportunity, setOpportunity] = useState(null);
    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [actionLoading, setActionLoading] = useState(false);
    const [applicationStatusLoading, setApplicationStatusLoading] = useState(true);
    const [isApplied, setIsApplied] = useState(false);


    // ==========================================
    // LOAD OPPORTUNITY
    // ==========================================

    const fetchOpportunity = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getOpportunity(id);

            setOpportunity(
                data.opportunity || data
            );
        } catch (requestError) {
            console.error(
                "Failed to load opportunity:",
                requestError
            );

            setError(
                requestError.response?.data?.message ||
                "Failed to load opportunity."
            );
        } finally {
            setLoading(false);
        }
    }, [id]);


    useEffect(() => {
        fetchOpportunity();
    }, [fetchOpportunity]);


    // ==========================================
    // CHECK EXISTING APPLICATION
    // ==========================================

    useEffect(() => {
        let cancelled = false;

        async function fetchApplicationStatus() {
            try {
                setApplicationStatusLoading(true);

                const data = await getMyApplications();

                if (cancelled) {
                    return;
                }

                const applications = Array.isArray(data)
                    ? data
                    : data.applications || [];

                const existingApplication = applications.find(
                    (application) => {
                        const appliedOpportunityId =
                            application.opportunity?._id ||
                            application.opportunity;

                        return (
                            String(appliedOpportunityId) === String(id) &&
                            String(application.status).toLowerCase() !== "saved"
                        );
                    }
                );

                setIsApplied(Boolean(existingApplication));
            } catch (requestError) {
                console.error(
                    "Failed to check application status:",
                    requestError
                );
            } finally {
                if (!cancelled) {
                    setApplicationStatusLoading(false);
                }
            }
        }

        fetchApplicationStatus();

        return () => {
            cancelled = true;
        };
    }, [id]);


    // ==========================================
    // SAVE OPPORTUNITY
    // ==========================================

    async function handleSave() {
        if (actionLoading) {
            return;
        }

        setActionLoading(true);
        setError("");
        setMessage("");

        try {
            const data = await saveOpportunity(id);

            setMessage(
                data.message ||
                "Opportunity saved successfully."
            );
        } catch (saveError) {
            console.error("Save failed:", saveError);

            setError(
                saveError.response?.data?.message ||
                "Failed to save opportunity."
            );
        } finally {
            setActionLoading(false);
        }
    }


    // ==========================================
    // APPLY FOR OPPORTUNITY
    // ==========================================

    async function handleApply() {
        if (actionLoading || isApplied || applicationStatusLoading) {
            return;
        }

        setActionLoading(true);
        setError("");
        setMessage("");

        try {
            const data = await applyForOpportunity(id);

            // Immediately update the button.
            setIsApplied(true);

            setMessage(
                data.message ||
                "Application submitted successfully."
            );
        } catch (applyError) {
            console.error("Apply failed:", applyError);

            const errorMessage =
                applyError.response?.data?.message ||
                "Failed to apply.";

            // Backend duplicate protection.
            if (
                errorMessage.toLowerCase().includes("already applied")
            ) {
                setIsApplied(true);
                setError("");
                setMessage(
                    "You have already applied for this opportunity."
                );
            } else {
                setError(errorMessage);
            }
        } finally {
            setActionLoading(false);
        }
    }


    // ==========================================
    // DEADLINE TEXT
    // ==========================================

    function getDeadlineText() {
        if (!opportunity?.deadline) {
            return "Not specified";
        }

        return new Date(
            opportunity.deadline
        ).toLocaleString(
            undefined,
            {
                dateStyle: "medium",
                timeStyle: "short"
            }
        );
    }


    // ==========================================
    // CHECK EXPIRED OPPORTUNITY
    // ==========================================

    function isExpired() {
        if (!opportunity?.deadline) {
            return false;
        }

        return (
            new Date(opportunity.deadline) < new Date()
        );
    }


    // ==========================================
    // LOADING
    // ==========================================

    if (loading) {
        return (
            <div className="loading-state">
                Loading opportunity...
            </div>
        );
    }


    // ==========================================
    // ERROR
    // ==========================================

    if (error && !opportunity) {
        return (
            <div className="opportunity-details-page">
                <div className="error-message">
                    {error}
                </div>

                <button
                    type="button"
                    onClick={() => navigate(-1)}
                >
                    ← Back
                </button>
            </div>
        );
    }


    // ==========================================
    // OPPORTUNITY NOT FOUND
    // ==========================================

    if (!opportunity) {
        return (
            <div className="empty-state">
                <h2>Opportunity not found</h2>

                <button
                    type="button"
                    onClick={() => navigate(-1)}
                >
                    ← Go Back
                </button>
            </div>
        );
    }


    const expired = isExpired();

    const canApply =
        !expired &&
        opportunity.status === "Active";


    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div className="opportunity-details-page">

            {/* BACK BUTTON */}

            <button
                type="button"
                className="back-button"
                onClick={() => navigate(-1)}
            >
                ← Back to Opportunities
            </button>


            {/* SUCCESS MESSAGE */}

            {message && (
                <div
                    className="success-message"
                    role="status"
                >
                    {message}
                </div>
            )}


            {/* ERROR MESSAGE */}

            {error && (
                <div
                    className="error-message"
                    role="alert"
                >
                    {error}
                </div>
            )}


            {/* OPPORTUNITY HEADER */}

            <header className="opportunity-details-header">
                <div className="opportunity-details-title">

                    <div className="opportunity-detail-meta">

                        <span className="opportunity-type">
                            {opportunity.type}
                        </span>

                        <span
                            className={
                                opportunity.status === "Active" && !expired
                                    ? "opportunity-status active"
                                    : "opportunity-status"
                            }
                        >
                            {expired
                                ? "Expired"
                                : opportunity.status}
                        </span>

                    </div>

                    <h1>{opportunity.title}</h1>

                    <p className="organization">
                        {opportunity.organization}
                    </p>

                </div>
            </header>


            {/* MAIN CONTENT */}

            <div className="opportunity-details-layout">

                <main>

                    {/* ABOUT */}

                    <section className="details-section">
                        <h2>About This Opportunity</h2>

                        <p>
                            {opportunity.description ||
                                "No description available."}
                        </p>
                    </section>


                    {/* REQUIRED SKILLS */}

                    <section className="details-section">
                        <h2>Required Skills</h2>

                        {(opportunity.requiredSkills || []).length > 0 ? (
                            <div className="skills-list">

                                {opportunity.requiredSkills.map(
                                    (skill) => (
                                        <span
                                            key={skill}
                                            className="skill-badge"
                                        >
                                            {skill}
                                        </span>
                                    )
                                )}

                            </div>
                        ) : (
                            <p>No specific skills listed.</p>
                        )}
                    </section>


                    {/* ELIGIBILITY */}

                    <section className="details-section">
                        <h2>Eligibility</h2>

                        <p>
                            {opportunity.eligibility ||
                                "Not specified."}
                        </p>
                    </section>


                    {/* RESOURCES */}

                    {(opportunity.resources || []).length > 0 && (
                        <section className="details-section">

                            <h2>Resources</h2>

                            <div className="opportunity-resources">

                                {opportunity.resources.map(
                                    (resource, index) => (
                                        <a
                                            key={`${resource}-${index}`}
                                            href={resource}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            Resource {index + 1}
                                        </a>
                                    )
                                )}

                            </div>
                        </section>
                    )}

                </main>


                {/* SIDEBAR */}

                <aside className="opportunity-details-sidebar">

                    {/* OPPORTUNITY INFORMATION */}

                    <div className="opportunity-info-card">

                        <div className="opportunity-info-item">
                            <span>Deadline</span>

                            <strong>
                                {getDeadlineText()}
                            </strong>
                        </div>


                        <div className="opportunity-info-item">
                            <span>Location</span>

                            <strong>
                                {opportunity.location ||
                                    "Not specified"}
                            </strong>
                        </div>


                        <div className="opportunity-info-item">
                            <span>Participation</span>

                            <strong>
                                {opportunity.participationMode ||
                                    "Not specified"}
                            </strong>
                        </div>


                        {opportunity.teamSize && (
                            <div className="opportunity-info-item">
                                <span>Team Size</span>

                                <strong>
                                    {opportunity.teamSize}
                                </strong>
                            </div>
                        )}


                        <div className="opportunity-info-item">
                            <span>Source</span>

                            <strong>
                                {opportunity.source ||
                                    "Not specified"}
                            </strong>
                        </div>

                    </div>


                    {/* ACTION BUTTONS */}

                    <div className="details-actions">

                        {/* SAVE */}

                        <button
                            type="button"
                            disabled={
                                actionLoading ||
                                expired ||
                                opportunity.status !== "Active"
                            }
                            onClick={handleSave}
                        >
                            🔖 Save Opportunity
                        </button>


                        {/* APPLY */}

                        <button
                            type="button"
                            disabled={
                                actionLoading ||
                                applicationStatusLoading ||
                                isApplied ||
                                !canApply
                            }
                            onClick={handleApply}
                        >
                            {isApplied
                                ? "Already Applied"
                                : applicationStatusLoading
                                    ? "Checking..."
                                    : actionLoading
                                        ? "Processing..."
                                        : "Apply"}
                        </button>


                        {/* EXTERNAL APPLICATION LINK */}

                        {opportunity.applicationLink && (
                            <a
                                href={opportunity.applicationLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="details-link-button"
                            >
                                Open Application ↗
                            </a>
                        )}


                        {/* PREPARATION */}

                        <Link
                            to={`/preparation/${opportunity._id}`}
                            className="details-link-button"
                        >
                            Prepare for This →
                        </Link>

                    </div>

                </aside>

            </div>

        </div>
    );
}


export default OpportunityDetails;
