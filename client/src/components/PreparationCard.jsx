function PreparationCard({
    item,
    onProgressChange,
    disabled
}) {
    function handleProgressChange(event) {
        const progress = Number(
            event.target.value
        );

        onProgressChange(
            item.skill,
            progress
        );
    }

    return (
        <article className="preparation-card">

            <div className="preparation-card-header">

                <div>
                    <h3>
                        {item.skill}
                    </h3>

                    <span>
                        Estimated:{" "}
                        {item.estimatedDays}{" "}
                        day
                        {item.estimatedDays === 1
                            ? ""
                            : "s"}
                    </span>
                </div>

                <span className="preparation-status">
                    {item.status}
                </span>

            </div>

            <div className="preparation-progress">

                <div className="progress-header">
                    <span>
                        Progress
                    </span>

                    <strong>
                        {item.progress}%
                    </strong>
                </div>

                <input
                    type="range"
                    min="0"
                    max="100"
                    step="25"
                    value={item.progress}
                    onChange={
                        handleProgressChange
                    }
                    disabled={disabled}
                />

                <div className="progress-bar">
                    <div
                        className="progress-bar-fill"
                        style={{
                            width:
                                `${item.progress}%`
                        }}
                    />
                </div>

            </div>

            <div className="preparation-topics">

                <h4>
                    Topics
                </h4>

                <ul>
                    {(item.topics || []).map(
                        topic => (
                            <li key={topic}>
                                {topic}
                            </li>
                        )
                    )}
                </ul>

            </div>

            <div className="preparation-resources">

                <h4>
                    Resources
                </h4>

                {item.resources?.length > 0 ? (
                    <div>
                        {item.resources.map(
                            resource => (
                                <a
                                    key={
                                        resource.id
                                    }
                                    href={
                                        resource.url
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="resource-link"
                                >
                                    {resource.title}
                                </a>
                            )
                        )}
                    </div>
                ) : (
                    <p>
                        No resources available
                        for this skill yet.
                    </p>
                )}

            </div>

        </article>
    );
}

export default PreparationCard;