import {
    useEffect,
    useState
} from "react";

import {
    Link
} from "react-router-dom";

import {
    getMyApplications,
    updateApplicationStatus
} from "../services/opportunityService";

function Applications() {
    const [
        applications,
        setApplications
    ] = useState([]);

    const [
        loading,
        setLoading
    ] = useState(true);

    const [
        error,
        setError
    ] = useState("");

    const [
        updatingId,
        setUpdatingId
    ] = useState(null);

    useEffect(() => {
        let cancelled = false;

        async function fetchApplications() {
            try {
                const data =
                    await getMyApplications();

                if (cancelled) {
                    return;
                }

                setApplications(
                    data.applications || []
                );
            } catch (error) {
                if (cancelled) {
                    return;
                }

                console.error(
                    "Failed to load applications:",
                    error
                );

                setError(
                    error.response?.data?.message ||
                    "Failed to load applications."
                );
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        fetchApplications();

        return () => {
            cancelled = true;
        };
    }, []);

    async function changeStatus(
        opportunityId,
        status
    ) {
        try {
            setUpdatingId(
                opportunityId
            );

            setError("");

            const data =
                await updateApplicationStatus(
                    opportunityId,
                    {
                        status
                    }
                );

            setApplications(
                previous =>
                    previous.map(
                        application => {
                            if (
                                application
                                    .opportunity
                                    ?._id !==
                                opportunityId
                            ) {
                                return application;
                            }

                            return {
                                ...application,
                                ...data.application
                            };
                        }
                    )
            );
        } catch (error) {
            console.error(
                "Failed to update application:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to update application."
            );
        } finally {
            setUpdatingId(null);
        }
    }

    if (loading) {
        return (
            <div className="loading-state">
                Loading applications...
            </div>
        );
    }

    return (
        <div className="applications-page">

            <div className="page-header">

                <span className="section-kicker">
                    TRACKING
                </span>

                <h1>
                    My Applications
                </h1>

                <p>
                    Track your saved and
                    applied opportunities.
                </p>

            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {applications.length === 0 ? (

                <div className="empty-state">

                    <h2>
                        No applications yet
                    </h2>

                    <p>
                        Save or apply to an
                        opportunity to track it here.
                    </p>

                    <Link
                        to="/opportunities"
                    >
                        Browse Opportunities
                    </Link>

                </div>

            ) : (

                <div className="applications-list">

                    {applications.map(
                        application => {

                            const opportunity =
                                application
                                    .opportunity;

                            if (!opportunity) {
                                return null;
                            }

                            return (
                                <article
                                    key={
                                        application
                                            ._id
                                    }
                                    className="application-card"
                                >

                                    <div className="application-card-header">

                                        <div>

                                            <span className="opportunity-type">
                                                {
                                                    opportunity
                                                        .type
                                                }
                                            </span>

                                            <h2>
                                                {
                                                    opportunity
                                                        .title
                                                }
                                            </h2>

                                            <p>
                                                {
                                                    opportunity
                                                        .organization
                                                }
                                            </p>

                                        </div>

                                        <span className="application-status-pill">
                                            {
                                                application
                                                    .status
                                            }
                                        </span>

                                    </div>

                                    <div className="application-meta">

                                        {opportunity.deadline && (
                                            <span>
                                                Deadline:{" "}
                                                {new Date(
                                                    opportunity.deadline
                                                ).toLocaleDateString()}
                                            </span>
                                        )}

                                        {application.oaDate && (
                                            <span>
                                                OA:{" "}
                                                {new Date(
                                                    application.oaDate
                                                ).toLocaleDateString()}
                                            </span>
                                        )}

                                        {application.interviewDate && (
                                            <span>
                                                Interview:{" "}
                                                {new Date(
                                                    application.interviewDate
                                                ).toLocaleDateString()}
                                            </span>
                                        )}

                                    </div>

                                    <div className="application-actions">

                                        <select
                                            value={
                                                application
                                                    .status
                                            }
                                            disabled={
                                                updatingId ===
                                                opportunity
                                                    ._id
                                            }
                                            onChange={
                                                event =>
                                                    changeStatus(
                                                        opportunity
                                                            ._id,
                                                        event
                                                            .target
                                                            .value
                                                    )
                                            }
                                        >

                                            <option value="Saved">
                                                Saved
                                            </option>

                                            <option value="Applied">
                                                Applied
                                            </option>

                                            <option value="OA">
                                                OA
                                            </option>

                                            <option value="Interview">
                                                Interview
                                            </option>

                                            <option value="Selected">
                                                Selected
                                            </option>

                                            <option value="Rejected">
                                                Rejected
                                            </option>

                                        </select>

                                        <Link
                                            to={`/opportunities/${opportunity._id}`}
                                            className="view-opportunity-button"
                                        >
                                            View Opportunity
                                        </Link>

                                    </div>

                                </article>
                            );
                        }
                    )}

                </div>

            )}

        </div>
    );
}

export default Applications;