import {
    Link
} from "react-router-dom";

import MatchScore
    from "./MatchScore";

function RecommendationCard({
    recommendation
}) {
    function formatDate(date) {
        if (!date) {
            return "Not specified";
        }

        const parsed =
            new Date(date);

        if (
            Number.isNaN(
                parsed.getTime()
            )
        ) {
            return "Not specified";
        }

        return parsed.toLocaleDateString();
    }

    const breakdown =
        recommendation.breakdown ||
        {};

    return (
        <article className="recommendation-card">

            <div className="recommendation-header">

                <div>

                    <div className="opportunity-card-top">

                        <span className="opportunity-type">
                            {
                                recommendation.type
                            }
                        </span>

                    </div>

                    <h2>
                        {
                            recommendation.title
                        }
                    </h2>

                    <p className="organization">
                        {
                            recommendation.organization
                        }
                    </p>

                </div>

                <MatchScore
                    score={
                        recommendation.matchScore
                    }
                />

            </div>

            <div className="recommendation-breakdown">

                <div>
                    <span>
                        Skills
                    </span>

                    <strong>
                        {breakdown.skills ?? 0}%
                    </strong>
                </div>

                <div>
                    <span>
                        Similarity
                    </span>

                    <strong>
                        {breakdown.similarity ?? 0}%
                    </strong>
                </div>

                <div>
                    <span>
                        Preferences
                    </span>

                    <strong>
                        {
                            breakdown.preferences ??
                            0
                        }%
                    </strong>
                </div>

                <div>
                    <span>
                        Eligibility
                    </span>

                    <strong>
                        {
                            breakdown.eligibility ??
                            0
                        }%
                    </strong>
                </div>

                <div>
                    <span>
                        Deadline
                    </span>

                    <strong>
                        {
                            breakdown.deadline ??
                            0
                        }%
                    </strong>
                </div>

            </div>

            <div className="recommendation-skills">

                <div>

                    <h3>
                        Matched Skills
                    </h3>

                    {(
                        recommendation
                            .matchedSkills ||
                        []
                    ).length > 0 ? (

                        <div className="skills-list">

                            {recommendation
                                .matchedSkills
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

                        </div>

                    ) : (
                        <p>
                            No direct skill matches.
                        </p>
                    )}

                </div>

                <div>

                    <h3>
                        Missing Skills
                    </h3>

                    {(
                        recommendation
                            .missingSkills ||
                        []
                    ).length > 0 ? (

                        <div className="skills-list">

                            {recommendation
                                .missingSkills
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

                    ) : (
                        <p>
                            No missing required skills.
                        </p>
                    )}

                </div>

            </div>

            <div className="recommendation-explanation">

                <h3>
                    Why this matches you
                </h3>

                <p>
                    {
                        recommendation
                            .explanation ||
                        "This opportunity matches your profile."
                    }
                </p>

            </div>

            <div className="recommendation-footer">

                <span>
                    Deadline:{" "}
                    {
                        formatDate(
                            recommendation.deadline
                        )
                    }
                </span>

                <Link
                    to={`/opportunities/${recommendation.opportunityId}`}
                    className="view-opportunity-button"
                >
                    View Opportunity
                </Link>

            </div>

        </article>
    );
}

export default RecommendationCard;