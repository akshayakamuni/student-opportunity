import {
    Link
} from "react-router-dom";

function OpportunityCard({
    opportunity
}) {
    function formatDate(date) {
        if (!date) {
            return "Not specified";
        }

        const parsedDate =
            new Date(date);

        if (
            Number.isNaN(
                parsedDate.getTime()
            )
        ) {
            return "Not specified";
        }

        return parsedDate.toLocaleDateString();
    }

    return (
        <article className="opportunity-card">

            <div className="opportunity-card-top">

                <span className="opportunity-type">
                    {opportunity.type}
                </span>

                {opportunity.status && (
                    <span className="opportunity-status">
                        {opportunity.status}
                    </span>
                )}

            </div>

            <h2>
                {opportunity.title}
            </h2>

            <p className="organization">
                {opportunity.organization}
            </p>

            <p>
                {
                    opportunity.description ||
                    "No description available."
                }
            </p>

            <div className="opportunity-meta">

                {opportunity.location && (
                    <span>
                        📍{" "}
                        {opportunity.location}
                    </span>
                )}

                {opportunity.deadline && (
                    <span>
                        🗓️{" "}
                        {formatDate(
                            opportunity.deadline
                        )}
                    </span>
                )}

            </div>

            <div className="skills-list">

                {(
                    opportunity.requiredSkills ||
                    []
                )
                    .slice(0, 5)
                    .map(
                        skill => (
                            <span
                                key={skill}
                                className="skill-badge"
                            >
                                {skill}
                            </span>
                        )
                    )}

            </div>

            <Link
                to={`/opportunities/${opportunity._id}`}
                className="view-opportunity-button"
            >
                View Details
            </Link>

        </article>
    );
}

export default OpportunityCard;