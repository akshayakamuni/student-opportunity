import {
    useEffect,
    useState
} from "react";

import {
    getOpportunities
} from "../services/opportunityService";

import OpportunityCard
    from "../components/OpportunityCard";

function Opportunities() {
    const [
        opportunities,
        setOpportunities
    ] = useState([]);

    const [search, setSearch] =
        useState("");

    const [type, setType] =
        useState("");

    const [location, setLocation] =
        useState("");

    const [skills, setSkills] =
        useState("");

    const [sort, setSort] =
        useState("latest");

    const [page, setPage] =
        useState(1);

    const limit = 10;

    const [
        pagination,
        setPagination
    ] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0
    });

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    async function loadOpportunities(
        customPage = page
    ) {
        try {
            setLoading(true);
            setError("");

            const params = {
                page: customPage,
                limit,
                sort,

                search:
                    search.trim() ||
                    undefined,

                type:
                    type ||
                    undefined,

                location:
                    location.trim() ||
                    undefined,

                skills:
                    skills.trim() ||
                    undefined
            };

            const data =
                await getOpportunities(
                    params
                );

            setOpportunities(
                data.opportunities ||
                []
            );

            setPagination(
                data.pagination || {
                    page: customPage,
                    limit,
                    total: 0,
                    totalPages: 0
                }
            );
        } catch (error) {
            console.error(
                "Failed to load opportunities:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to load opportunities."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        loadOpportunities(page);

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        page,
        sort,
        type
    ]);

    function handleSearch(event) {
        event.preventDefault();

        setPage(1);

        loadOpportunities(1);
    }

    function handleClear() {
        setSearch("");
        setType("");
        setLocation("");
        setSkills("");
        setSort("latest");
        setPage(1);

        setTimeout(
            () =>
                loadOpportunities(
                    1
                ),
            0
        );
    }

    return (
        <div className="opportunities-page">

            <div className="page-header">

                <span className="section-kicker">
                    DISCOVER
                </span>

                <h1>
                    Opportunities
                </h1>

                <p>
                    Find internships,
                    hackathons, contests and
                    other opportunities.
                </p>

            </div>

            <div className="opportunity-filters">

                <form
                    onSubmit={
                        handleSearch
                    }
                >

                    <input
                        type="text"
                        placeholder="Search opportunities..."
                        value={search}
                        onChange={
                            event =>
                                setSearch(
                                    event.target.value
                                )
                        }
                    />

                    <button type="submit">
                        Search
                    </button>

                </form>

                <div className="filter-row">

                    <select
                        value={type}
                        onChange={
                            event => {
                                setType(
                                    event.target.value
                                );

                                setPage(1);
                            }
                        }
                    >

                        <option value="">
                            All Types
                        </option>

                        <option value="Hackathon">
                            Hackathon
                        </option>

                        <option value="Internship">
                            Internship
                        </option>

                        <option value="Coding Contest">
                            Coding Contest
                        </option>

                        <option value="Research">
                            Research
                        </option>

                        <option value="Scholarship">
                            Scholarship
                        </option>

                    </select>

                    <input
                        type="text"
                        placeholder="Location"
                        value={location}
                        onChange={
                            event =>
                                setLocation(
                                    event.target.value
                                )
                        }
                    />

                    <input
                        type="text"
                        placeholder="Skills: Python, React"
                        value={skills}
                        onChange={
                            event =>
                                setSkills(
                                    event.target.value
                                )
                        }
                    />

                    <select
                        value={sort}
                        onChange={
                            event => {
                                setSort(
                                    event.target.value
                                );

                                setPage(1);
                            }
                        }
                    >

                        <option value="latest">
                            Latest
                        </option>

                        <option value="deadline">
                            Deadline
                        </option>

                        <option value="oldest">
                            Oldest
                        </option>

                    </select>

                    <button
                        type="button"
                        onClick={
                            handleClear
                        }
                    >
                        Clear
                    </button>

                </div>

            </div>

            {loading && (
                <div className="loading-state">
                    Loading opportunities...
                </div>
            )}

            {error && !loading && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {!loading &&
                !error &&
                opportunities.length === 0 && (
                    <div className="empty-state">
                        <h2>
                            No opportunities found
                        </h2>

                        <p>
                            Try changing your
                            filters or search terms.
                        </p>
                    </div>
                )}

            {!loading &&
                !error &&
                opportunities.length > 0 && (
                    <>

                        <div className="opportunity-grid">

                            {opportunities.map(
                                opportunity => (
                                    <OpportunityCard
                                        key={
                                            opportunity._id
                                        }
                                        opportunity={
                                            opportunity
                                        }
                                    />
                                )
                            )}

                        </div>

                        <div className="pagination">

                            <button
                                type="button"
                                disabled={
                                    page <= 1
                                }
                                onClick={() =>
                                    setPage(
                                        current =>
                                            current - 1
                                    )
                                }
                            >
                                Previous
                            </button>

                            <span>
                                Page{" "}
                                {pagination.page}{" "}
                                of{" "}
                                {Math.max(
                                    pagination.totalPages ||
                                    1,
                                    1
                                )}
                            </span>

                            <button
                                type="button"
                                disabled={
                                    page >=
                                    pagination.totalPages
                                }
                                onClick={() =>
                                    setPage(
                                        current =>
                                            current + 1
                                    )
                                }
                            >
                                Next
                            </button>

                        </div>

                    </>
                )}

        </div>
    );
}

export default Opportunities;