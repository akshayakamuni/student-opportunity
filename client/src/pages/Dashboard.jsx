import MatchScore from "../components/MatchScore";
import {
    useEffect,
    useState
} from "react";

import {
    Link
} from "react-router-dom";

import {
    useAuth
} from "../context/AuthContext";

import {
    getRecommendations
} from "../services/recommendationService";

import {
    getMyApplications
} from "../services/opportunityService";

import {
    getNotifications
} from "../services/notificationService";

import {
    getAllPreparationPlans
} from "../services/preparationService";

function Dashboard() {
    const {
        user
    } = useAuth();

    const [
        recommendations,
        setRecommendations
    ] = useState([]);

    const [
        applications,
        setApplications
    ] = useState([]);

    const [
        notifications,
        setNotifications
    ] = useState([]);

    const [
        preparationPlans,
        setPreparationPlans
    ] = useState([]);

    const [
        unreadCount,
        setUnreadCount
    ] = useState(0);

    const [
        loading,
        setLoading
    ] = useState(true);

    const [
        error,
        setError
    ] = useState("");

    useEffect(() => {
        async function loadDashboard() {
            try {
                setLoading(true);
                setError("");

                const [
                    recommendationData,
                    applicationData,
                    notificationData,
                    preparationData
                ] = await Promise.all([
                    getRecommendations({
                        limit: 5
                    }),

                    getMyApplications(),

                    getNotifications(),

                    getAllPreparationPlans()
                ]);

                setRecommendations(
                    recommendationData
                        .recommendations ||
                    []
                );

                setApplications(
                    applicationData
                        .applications ||
                    []
                );

                setNotifications(
                    (
                        notificationData
                            .notifications ||
                        []
                    ).slice(0, 4)
                );

                setUnreadCount(
                    notificationData
                        .unreadCount ||
                    0
                );

                setPreparationPlans(
                    preparationData
                        .preparations ||
                    []
                );

            } catch (error) {
                console.error(
                    "Dashboard loading failed:",
                    error
                );

                setError(
                    error.response?.data?.message ||
                    "Some dashboard data could not be loaded."
                );
            } finally {
                setLoading(false);
            }
        }

        loadDashboard();
    }, []);

    const savedCount =
        applications.filter(
            application =>
                application.status ===
                "Saved"
        ).length;

    const appliedCount =
        applications.filter(
            application =>
                [
                    "Applied",
                    "OA",
                    "Interview",
                    "Selected"
                ].includes(
                    application.status
                )
        ).length;

    const interviewCount =
        applications.filter(
            application =>
                application.status ===
                "Interview"
        ).length;

    const selectedCount =
        applications.filter(
            application =>
                application.status ===
                "Selected"
        ).length;

    if (loading) {
        return (
            <div className="dashboard-loading">

                <div className="loading-skeleton large" />

                <div className="loading-skeleton-row">

                    <div className="loading-skeleton" />
                    <div className="loading-skeleton" />
                    <div className="loading-skeleton" />
                    <div className="loading-skeleton" />

                </div>

                <div className="loading-skeleton large" />

            </div>
        );
    }

    return (
        <div className="dashboard-page">

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {/* ==================================================
                HERO
            ================================================== */}

            <section className="dashboard-hero">

                <div className="dashboard-hero-content">

                    <div className="dashboard-hero-text">

                        <span className="dashboard-eyebrow">
                            Student Opportunity Hub
                        </span>

                        <h1>
                            Welcome back,{" "}
                            <span>
                                {user?.name ||
                                    "Student"}
                            </span>
                        </h1>

                        <p>
                            Discover relevant
                            opportunities, prepare
                            for them, and track your
                            journey from application
                            to selection.
                        </p>

                        <div className="dashboard-hero-actions">

                            <Link
                                to="/recommendations"
                                className="primary-button"
                            >
                                View Recommendations
                            </Link>

                            <Link
                                to="/opportunities"
                                className="secondary-button"
                            >
                                Browse Opportunities
                            </Link>

                        </div>

                    </div>

                    <div className="dashboard-hero-visual">

                        <div className="hero-score-card">

                            <span>
                                Your Profile
                            </span>

                            <strong>
                                {
                                    user?.skills
                                        ?.length ||
                                    0
                                }
                            </strong>

                            <small>
                                Skills tracked
                            </small>

                        </div>

                        <div className="hero-score-card">

                            <span>
                                Notifications
                            </span>

                            <strong>
                                {unreadCount}
                            </strong>

                            <small>
                                Unread
                            </small>

                        </div>

                    </div>

                </div>

            </section>

            {/* ==================================================
                STATS
            ================================================== */}

            <section className="dashboard-stats">

                <div className="stat-card">

                    <div className="stat-icon">
                        🔖
                    </div>

                    <div>
                        <span>
                            Saved
                        </span>

                        <strong>
                            {savedCount}
                        </strong>
                    </div>

                </div>

                <div className="stat-card">

                    <div className="stat-icon">
                        📤
                    </div>

                    <div>
                        <span>
                            Applied
                        </span>

                        <strong>
                            {appliedCount}
                        </strong>
                    </div>

                </div>

                <div className="stat-card">

                    <div className="stat-icon">
                        🎯
                    </div>

                    <div>
                        <span>
                            Interviews
                        </span>

                        <strong>
                            {interviewCount}
                        </strong>
                    </div>

                </div>

                <div className="stat-card">

                    <div className="stat-icon">
                        🏆
                    </div>

                    <div>
                        <span>
                            Selected
                        </span>

                        <strong>
                            {selectedCount}
                        </strong>
                    </div>

                </div>

            </section>

            {/* ==================================================
                RECOMMENDATIONS
            ================================================== */}

            <section className="dashboard-section">

                <div className="section-header">

                    <div>

                        <span className="section-kicker">
                            PERSONALIZED
                        </span>

                        <h2>
                            Recommended for you
                        </h2>

                        <p>
                            Top opportunities based
                            on your current profile.
                        </p>

                    </div>

                    <Link
                        to="/recommendations"
                        className="section-link"
                    >
                        View all →
                    </Link>

                </div>

                {recommendations.length > 0 ? (

                    <div className="dashboard-recommendations">

                        {recommendations
                            .slice(0, 3)
                            .map(
                                recommendation => (
                                    <article
                                        key={
                                            recommendation
                                                .opportunityId
                                        }
                                        className="dashboard-recommendation-card"
                                    >

                                        <div className="recommendation-card-main">

                                            <span className="opportunity-type">
                                                {
                                                    recommendation
                                                        .type
                                                }
                                            </span>

                                            <h3>
                                                {
                                                    recommendation
                                                        .title
                                                }
                                            </h3>

                                            <p>
                                                {
                                                    recommendation
                                                        .organization
                                                }
                                            </p>

                                        </div>

                                        <MatchScore
                                            score={
                                                recommendation.matchScore
                                            }
                                            size="small"
                                        />

                                        <Link
                                            to={`/opportunities/${recommendation.opportunityId}`}
                                        >
                                            View
                                        </Link>

                                    </article>
                                )
                            )}

                    </div>

                ) : (

                    <div className="empty-state">
                        <h3>
                            Build your recommendations
                        </h3>

                        <p>
                            Add more skills,
                            interests and preferred
                            roles to your profile.
                        </p>

                        <Link
                            to="/profile"
                        >
                            Update Profile
                        </Link>
                    </div>

                )}

            </section>

            {/* ==================================================
                TWO COLUMN SECTION
            ================================================== */}

            <section className="dashboard-grid">

                {/* APPLICATIONS */}

                <div className="dashboard-panel">

                    <div className="section-header">

                        <div>

                            <span className="section-kicker">
                                TRACKING
                            </span>

                            <h2>
                                Applications
                            </h2>

                        </div>

                        <Link
                            to="/applications"
                            className="section-link"
                        >
                            View all →
                        </Link>

                    </div>

                    {applications.length > 0 ? (

                        <div className="application-mini-list">

                            {applications
                                .slice(0, 5)
                                .map(
                                    application => (
                                        <div
                                            key={
                                                application
                                                    ._id
                                            }
                                            className="application-mini-card"
                                        >

                                            <div>

                                                <strong>
                                                    {
                                                        application
                                                            .opportunity
                                                            ?.title ||
                                                        "Opportunity"
                                                    }
                                                </strong>

                                                <span>
                                                    {
                                                        application
                                                            .opportunity
                                                            ?.organization ||
                                                        ""
                                                    }
                                                </span>

                                            </div>

                                            <span className="application-status-pill">
                                                {
                                                    application
                                                        .status
                                                }
                                            </span>

                                        </div>
                                    )
                                )}

                        </div>

                    ) : (

                        <div className="empty-state compact">
                            <p>
                                No applications yet.
                            </p>

                            <Link
                                to="/opportunities"
                            >
                                Browse Opportunities
                            </Link>
                        </div>

                    )}

                </div>

                {/* NOTIFICATIONS */}

                <div className="dashboard-panel">

                    <div className="section-header">

                        <div>

                            <span className="section-kicker">
                                UPDATES
                            </span>

                            <h2>
                                Notifications
                            </h2>

                        </div>

                        <Link
                            to="/notifications"
                            className="section-link"
                        >
                            View all →
                        </Link>

                    </div>

                    {notifications.length > 0 ? (

                        <div className="notification-mini-list">

                            {notifications.map(
                                notification => (
                                    <div
                                        key={
                                            notification
                                                ._id
                                        }
                                        className={
                                            notification.read
                                                ? "notification-mini-card"
                                                : "notification-mini-card unread"
                                        }
                                    >

                                        <div>

                                            <strong>
                                                {
                                                    notification
                                                        .title
                                                }
                                            </strong>

                                            <p>
                                                {
                                                    notification
                                                        .message
                                                }
                                            </p>

                                        </div>

                                        {!notification.read && (
                                            <span className="new-dot" />
                                        )}

                                    </div>
                                )
                            )}

                        </div>

                    ) : (

                        <div className="empty-state compact">
                            <p>
                                No new notifications.
                            </p>
                        </div>

                    )}

                </div>

            </section>

            {/* ==================================================
                PREPARATION
            ================================================== */}

            <section className="dashboard-section">

                <div className="section-header">

                    <div>

                        <span className="section-kicker">
                            PREPARATION
                        </span>

                        <h2>
                            Your preparation plans
                        </h2>

                        <p>
                            Continue improving your
                            readiness for active opportunities.
                        </p>

                    </div>

                    <Link
                        to="/recommendations"
                        className="section-link"
                    >
                        Find more →
                    </Link>

                </div>

                {preparationPlans.length > 0 ? (

                    <div className="dashboard-preparation-list">

                        {preparationPlans
                            .slice(0, 3)
                            .map(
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
                                                    plan
                                                        .readinessScore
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
                                                        plan
                                                            .skillCoverage
                                                    }%
                                                </strong>

                                            </div>

                                            <div>

                                                <span>
                                                    Progress
                                                </span>

                                                <strong>
                                                    {
                                                        plan
                                                            .overallProgress
                                                    }%
                                                </strong>

                                            </div>

                                            <div>

                                                <span>
                                                    Days Left
                                                </span>

                                                <strong>
                                                    {
                                                        plan
                                                            .daysRemaining ??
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

                ) : (

                    <div className="preparation-dashboard-empty">

                        <div>

                            <h3>
                                Start preparing for your next opportunity
                            </h3>

                            <p>
                                Get skill gaps, learning
                                resources, deadline analysis
                                and a readiness score.
                            </p>

                        </div>

                        <Link
                            to="/recommendations"
                            className="primary-button"
                        >
                            Start Preparing
                        </Link>

                    </div>

                )}

            </section>

        </div>
    );
}

export default Dashboard;