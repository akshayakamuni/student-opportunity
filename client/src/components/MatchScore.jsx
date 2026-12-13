function MatchScore({
    score,
    size = "normal"
}) {
    return (
        <div
            className={
                `match-score match-score-${size}`
            }
        >
            <strong>
                {score ?? 0}%
            </strong>

            <span>
                Match
            </span>
        </div>
    );
}

export default MatchScore;