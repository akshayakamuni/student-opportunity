import {
    useCallback,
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


    const [
        search,
        setSearch
    ] = useState("");


    const [
        type,
        setType
    ] = useState("");


    const [
        location,
        setLocation
    ] = useState("");


    const [
        skills,
        setSkills
    ] = useState("");


    const [
        sort,
        setSort
    ] = useState("latest");


    const [
        page,
        setPage
    ] = useState(1);


    const [
        pagination,
        setPagination
    ] = useState({

        page:
            1,

        limit:
            10,

        total:
            0,

        totalPages:
            0
    });


    const [
        loading,
        setLoading
    ] = useState(true);


    const [
        error,
        setError
    ] = useState("");


    const limit = 10;


    /*
    ==================================================
    LOAD OPPORTUNITIES
    ==================================================
    */

    const loadOpportunities =
        useCallback(
            async (
                requestedPage = 1
            ) => {

                try {

                    setLoading(
                        true
                    );

                    setError("");


                    const params = {

                        page:
                            requestedPage,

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
                        data.pagination ||
                        {

                            page:
                                requestedPage,

                            limit,

                            total:
                                0,

                            totalPages:
                                0
                        }
                    );

                } catch (requestError) {

                    console.error(
                        "Failed to load opportunities:",
                        requestError
                    );


                    setError(
                        requestError.response?.data?.message ||
                        "Failed to load opportunities."
                    );

                } finally {

                    setLoading(
                        false
                    );
                }

            },
            [
                search,
                type,
                location,
                skills,
                sort
            ]
        );


    /*
    ==================================================
    LOAD WHEN FILTERS / PAGE CHANGE
    ==================================================
    */

    useEffect(() => {

        loadOpportunities(
            page
        );

    }, [
        page,
        loadOpportunities
    ]);


    /*
    ==================================================
    SEARCH
    ==================================================
    */

    function handleSearch(
        event
    ) {

        event.preventDefault();


        if (
            page !== 1
        ) {

            setPage(1);

        } else {

            loadOpportunities(
                1
            );
        }
    }


    /*
    ==================================================
    CLEAR
    ==================================================
    */

    function handleClear() {

        setSearch("");
        setType("");
        setLocation("");
        setSkills("");
        setSort("latest");
        setPage(1);
    }


    /*
    ==================================================
    FILTER CHANGE
    ==================================================
    */

    function handleTypeChange(
        event
    ) {

        setType(
            event.target.value
        );

        setPage(1);
    }


    function handleSortChange(
        event
    ) {

        setSort(
            event.target.value
        );

        setPage(1);
    }


    /*
    ==================================================
    RENDER
    ==================================================
    */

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
                    hackathons, contests,
                    research programs and
                    other opportunities.
                </p>

            </div>


            {/* =========================================
                FILTERS
            ========================================= */}

            <div className="opportunity-filters">

                <form
                    onSubmit={
                        handleSearch
                    }
                >

                    <input
                        type="text"
                        placeholder="Search opportunities..."
                        value={
                            search
                        }
                        onChange={
                            event =>
                                setSearch(
                                    event.target.value
                                )
                        }
                    />


                    <button
                        type="submit"
                    >
                        Search
                    </button>

                </form>


                <div className="filter-row">

                    <select
                        value={
                            type
                        }
                        onChange={
                            handleTypeChange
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
                        value={
                            location
                        }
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
                        value={
                            skills
                        }
                        onChange={
                            event =>
                                setSkills(
                                    event.target.value
                                )
                        }
                    />


                    <select
                        value={
                            sort
                        }
                        onChange={
                            handleSortChange
                        }
                    >

                        <option value="latest">
                            Latest
                        </option>

                        <option value="deadline">
                            Nearest Deadline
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


            {/* =========================================
                LOADING
            ========================================= */}

            {loading && (

                <div className="loading-state">

                    Loading opportunities...

                </div>

            )}


            {/* =========================================
                ERROR
            ========================================= */}

            {error &&
                !loading && (

                    <div
                        className="error-message"
                        role="alert"
                    >
                        {error}
                    </div>

                )}


            {/* =========================================
                EMPTY
            ========================================= */}

            {!loading &&
                !error &&
                opportunities.length === 0 && (

                    <div className="empty-state">

                        <h2>
                            No opportunities found
                        </h2>


                        <p>
                            Try changing your
                            search or filters.
                        </p>


                        <button
                            type="button"
                            onClick={
                                handleClear
                            }
                        >
                            Clear Filters
                        </button>

                    </div>

                )}


            {/* =========================================
                RESULTS
            ========================================= */}

            {!loading &&
                !error &&
                opportunities.length > 0 && (

                    <>

                        <div className="opportunity-results-header">

                            <p>
                                Showing{" "}
                                <strong>
                                    {
                                        opportunities.length
                                    }
                                </strong>{" "}
                                of{" "}
                                <strong>
                                    {
                                        pagination.total
                                    }
                                </strong>{" "}
                                opportunities
                            </p>

                        </div>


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


                        {/* PAGINATION */}

                        {pagination.totalPages > 1 && (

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

                                    <strong>
                                        {
                                            pagination.page
                                        }
                                    </strong>

                                    {" "}of{" "}

                                    <strong>
                                        {
                                            pagination.totalPages
                                        }
                                    </strong>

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

                        )}

                    </>

                )}

        </div>
    );
}


export default Opportunities;