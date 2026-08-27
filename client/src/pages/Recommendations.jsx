import {
    useEffect,
    useState
} from "react";

import {
    getRecommendations
} from "../services/recommendationService";

import RecommendationCard
    from "../components/RecommendationCard";

function Recommendations() {
    const [
        recommendations,
        setRecommendations
    ] = useState([]);

    const [type, setType] =
        useState("");

    const [limit, setLimit] =
        useState(10);

    const [scoring, setScoring] =
        useState(null);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    async function loadRecommendations() {
        try {
            setLoading(true);
            setError("");

            const params = {
                limit
            };

            if (type) {
                params.type = type;
            }

            const data =
                await getRecommendations(
                    params
                );

            setRecommendations(
                data.recommendations ||
                []
            );

            setScoring(
                data.scoring ||
                null
            );
        } catch (error) {
            console.error(
                "Failed to load recommendations:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to load recommendations."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        loadRecommendations();

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        type,
        limit
    ]);

    return (
        <div className="recommendations-page">

            <div className="page-header">

                <span className="section-kicker">
                    AI MATCHING
                </span>

                <h1>
                    Recommended for You
                </h1>

                <p>
                    Opportunities ranked according
                    to your profile and preferences.
                </p>

            </div>

            <div className="recommendation-controls">

                <select
                    value={type}
                    onChange={
                        event =>
                            setType(
                                event.target.value
                            )
                    }
                >
                    <option value="">
                        All Opportunities
                    </option>

                    <option value="Internship">
                        Internships
                    </option>

                    <option value="Hackathon">
                        Hackathons
                    </option>

                    <option value="Coding Contest">
                        Coding Contests
                    </option>

                    <option value="Research">
                        Research
                    </option>

                    <option value="Scholarship">
                        Scholarships
                    </option>
                </select>

                <select
                    value={limit}
                    onChange={
                        event =>
                            setLimit(
                                Number(
                                    event.target.value
                                )
                            )
                    }
                >
                    <option value={5}>
                        Top 5
                    </option>

                    <option value={10}>
                        Top 10
                    </option>

                    <option value={20}>
                        Top 20
                    </option>
                </select>

            </div>

            {scoring && (
                <div className="scoring-info">

                    Skills: {scoring.skills}%
                    {" | "}
                    Similarity: {scoring.similarity}%
                    {" | "}
                    Preferences:{" "}
                    {scoring.preferences}%
                    {" | "}
                    Eligibility:{" "}
                    {scoring.eligibility}%
                    {" | "}
                    Deadline:{" "}
                    {scoring.deadline}%

                </div>
            )}

            {loading && (
                <div className="loading-state">
                    Generating recommendations...
                </div>
            )}

            {error && !loading && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {!loading &&
                !error &&
                recommendations.length === 0 && (
                    <div className="empty-state">

                        <h2>
                            No recommendations yet
                        </h2>

                        <p>
                            Complete your profile with
                            skills and interests to
                            improve matching.
                        </p>

                    </div>
                )}

            {!loading &&
                !error &&
                recommendations.length > 0 && (

                    <div className="recommendation-list">

                        {recommendations.map(
                            recommendation => (
                                <RecommendationCard
                                    key={
                                        recommendation
                                            .opportunityId
                                    }
                                    recommendation={
                                        recommendation
                                    }
                                />
                            )
                        )}

                    </div>
                )}

        </div>
    );
}

export default Recommendations;