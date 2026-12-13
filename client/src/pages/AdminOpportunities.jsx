import {
    useCallback,
    useEffect,
    useState
} from "react";

import {
    createOpportunity,
    getOpportunities,
    updateOpportunity,
    closeOpportunity,
    deleteOpportunity
} from "../services/opportunityService";


const EMPTY_FORM = {
    title: "",
    organization: "",
    type: "Internship",
    description: "",
    requiredSkills: "",
    eligibility: "",
    deadline: "",
    applicationLink: "",
    location: "",
    teamSize: "",
    participationMode: "",
    resources: "",
    source: "Admin",
    sourceUrl: ""
};


function AdminOpportunities() {

    const [
        opportunities,
        setOpportunities
    ] = useState([]);


    const [
        loading,
        setLoading
    ] = useState(true);


    const [
        saving,
        setSaving
    ] = useState(false);


    const [
        actionLoading,
        setActionLoading
    ] = useState(null);


    const [
        error,
        setError
    ] = useState("");


    const [
        message,
        setMessage
    ] = useState("");


    const [
        editingId,
        setEditingId
    ] = useState(null);


    const [
        showForm,
        setShowForm
    ] = useState(false);


    const [
        formData,
        setFormData
    ] = useState(
        EMPTY_FORM
    );


    /*
    ==================================================
    LOAD ALL OPPORTUNITIES
    ==================================================
    */

    const loadOpportunities =
        useCallback(
            async () => {

                try {

                    setLoading(
                        true
                    );

                    setError("");


                    /*
                    Admin needs all statuses,
                    not only Active.
                    */

                    const data =
                        await getOpportunities({
                            status: "Active",
                            limit: 50,
                            sort: "latest"
                        });


                    setOpportunities(
                        data.opportunities ||
                        []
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
            []
        );


    useEffect(() => {

        loadOpportunities();

    }, [
        loadOpportunities
    ]);


    /*
    ==================================================
    FORM CHANGE
    ==================================================
    */

    function handleChange(
        event
    ) {

        const {
            name,
            value
        } = event.target;


        setFormData(
            previous => ({
                ...previous,
                [name]:
                    value
            })
        );
    }


    /*
    ==================================================
    CONVERT COMMA LIST
    ==================================================
    */

    function toArray(
        value
    ) {

        return value
            .split(",")
            .map(
                item =>
                    item.trim()
            )
            .filter(Boolean);
    }


    /*
    ==================================================
    RESET FORM
    ==================================================
    */

    function resetForm() {

        setFormData(
            EMPTY_FORM
        );

        setEditingId(
            null
        );

        setShowForm(
            false
        );
    }


    /*
    ==================================================
    EDIT
    ==================================================
    */

    function handleEdit(
        opportunity
    ) {

        setFormData({

            title:
                opportunity.title ||
                "",

            organization:
                opportunity.organization ||
                "",

            type:
                opportunity.type ||
                "Internship",

            description:
                opportunity.description ||
                "",

            requiredSkills:
                (
                    opportunity.requiredSkills ||
                    []
                ).join(", "),

            eligibility:
                opportunity.eligibility ||
                "",

            deadline:
                opportunity.deadline
                    ? new Date(
                        opportunity.deadline
                    )
                        .toISOString()
                        .slice(
                            0,
                            16
                        )
                    : "",

            applicationLink:
                opportunity.applicationLink ||
                "",

            location:
                opportunity.location ||
                "",

            teamSize:
                opportunity.teamSize ||
                "",

            participationMode:
                opportunity.participationMode ||
                "",

            resources:
                (
                    opportunity.resources ||
                    []
                ).join(", "),

            source:
                opportunity.source ||
                "Admin",

            sourceUrl:
                opportunity.sourceUrl ||
                ""
        });


        setEditingId(
            opportunity._id
        );


        setShowForm(
            true
        );


        setError("");
        setMessage("");


        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }


    /*
    ==================================================
    SUBMIT
    ==================================================
    */

    async function handleSubmit(
        event
    ) {

        event.preventDefault();


        setSaving(
            true
        );

        setError("");
        setMessage("");


        try {

            if (
                !formData.title.trim()
            ) {

                setError(
                    "Opportunity title is required."
                );

                return;
            }


            if (
                !formData.organization.trim()
            ) {

                setError(
                    "Organization is required."
                );

                return;
            }


            if (
                !formData.sourceUrl.trim()
            ) {

                setError(
                    "Source URL is required."
                );

                return;
            }


            const payload = {

                title:
                    formData.title.trim(),

                organization:
                    formData.organization.trim(),

                type:
                    formData.type,

                description:
                    formData.description.trim(),

                requiredSkills:
                    toArray(
                        formData.requiredSkills
                    ),

                eligibility:
                    formData.eligibility.trim(),

                deadline:
                    formData.deadline
                        ? new Date(
                            formData.deadline
                        ).toISOString()
                        : null,

                applicationLink:
                    formData.applicationLink.trim(),

                location:
                    formData.location.trim(),

                teamSize:
                    formData.teamSize.trim(),

                participationMode:
                    formData.participationMode.trim(),

                resources:
                    toArray(
                        formData.resources
                    ),

                source:
                    formData.source.trim(),

                sourceUrl:
                    formData.sourceUrl.trim()
            };


            let data;


            if (
                editingId
            ) {

                data =
                    await updateOpportunity(
                        editingId,
                        payload
                    );


                setMessage(
                    data.message ||
                    "Opportunity updated successfully."
                );

            } else {

                data =
                    await createOpportunity(
                        payload
                    );


                setMessage(
                    data.message ||
                    "Opportunity created successfully."
                );
            }


            resetForm();


            await loadOpportunities();

        } catch (requestError) {

            console.error(
                "Opportunity save failed:",
                requestError
            );


            setError(
                requestError.response?.data?.message ||
                "Failed to save opportunity."
            );

        } finally {

            setSaving(
                false
            );
        }
    }


    /*
    ==================================================
    CLOSE
    ==================================================
    */

    async function handleClose(
        id
    ) {

        const confirmed =
            window.confirm(
                "Close this opportunity? Students will no longer be able to apply."
            );


        if (!confirmed) {
            return;
        }


        setActionLoading(
            id
        );

        setError("");
        setMessage("");


        try {

            const data =
                await closeOpportunity(
                    id
                );


            setMessage(
                data.message ||
                "Opportunity closed successfully."
            );


            await loadOpportunities();

        } catch (requestError) {

            console.error(
                "Close opportunity failed:",
                requestError
            );


            setError(
                requestError.response?.data?.message ||
                "Failed to close opportunity."
            );

        } finally {

            setActionLoading(
                null
            );
        }
    }


    /*
    ==================================================
    DELETE
    ==================================================
    */

    async function handleDelete(
        id
    ) {

        const confirmed =
            window.confirm(
                "Delete this opportunity permanently? This action cannot be undone."
            );


        if (!confirmed) {
            return;
        }


        setActionLoading(
            id
        );

        setError("");
        setMessage("");


        try {

            const data =
                await deleteOpportunity(
                    id
                );


            setMessage(
                data.message ||
                "Opportunity deleted successfully."
            );


            await loadOpportunities();

        } catch (requestError) {

            console.error(
                "Delete opportunity failed:",
                requestError
            );


            setError(
                requestError.response?.data?.message ||
                "Failed to delete opportunity."
            );

        } finally {

            setActionLoading(
                null
            );
        }
    }


    /*
    ==================================================
    DEADLINE FORMAT
    ==================================================
    */

    function formatDeadline(
        deadline
    ) {

        if (!deadline) {
            return "No deadline";
        }


        return new Date(
            deadline
        ).toLocaleString(
            undefined,
            {
                dateStyle:
                    "medium",

                timeStyle:
                    "short"
            }
        );
    }


    /*
    ==================================================
    DAYS REMAINING
    ==================================================
    */

    function getDaysRemaining(
        deadline
    ) {

        if (!deadline) {
            return null;
        }


        const difference =
            new Date(
                deadline
            ).getTime() -
            Date.now();


        return Math.ceil(
            difference /
            (
                1000 *
                60 *
                60 *
                24
            )
        );
    }


    return (

        <div className="admin-opportunities-page">

            {/* =========================================
                HEADER
            ========================================= */}

            <div className="page-header">

                <span className="section-kicker">
                    ADMIN
                </span>


                <h1>
                    Opportunity Management
                </h1>


                <p>
                    Create, update and manage the
                    opportunities available to students.
                </p>

            </div>


            {/* =========================================
                MESSAGES
            ========================================= */}

            {message && (

                <div
                    className="success-message"
                    role="status"
                >
                    {message}
                </div>

            )}


            {error && (

                <div
                    className="error-message"
                    role="alert"
                >
                    {error}
                </div>

            )}


            {/* =========================================
                FORM TOGGLE
            ========================================= */}

            <div className="admin-opportunities-toolbar">

                <div>

                    <strong>
                        {editingId
                            ? "Editing Opportunity"
                            : "Opportunity Library"}
                    </strong>

                    <span>
                        {opportunities.length} active{" "}
                        {opportunities.length === 1
                            ? "opportunity"
                            : "opportunities"}
                    </span>

                </div>


                <button
                    type="button"
                    onClick={() => {

                        if (
                            showForm &&
                            !editingId
                        ) {

                            resetForm();

                        } else {

                            setFormData(
                                EMPTY_FORM
                            );

                            setEditingId(
                                null
                            );

                            setShowForm(
                                true
                            );

                        }

                    }}
                >
                    {showForm
                        ? "Close Form"
                        : "+ Add Opportunity"}
                </button>

            </div>


            {/* =========================================
                FORM
            ========================================= */}

            {showForm && (

                <section className="admin-opportunity-form-card">

                    <div className="admin-form-heading">

                        <div>

                            <span className="section-kicker">
                                {editingId
                                    ? "EDIT"
                                    : "CREATE"}
                            </span>

                            <h2>
                                {editingId
                                    ? "Edit Opportunity"
                                    : "Create Opportunity"}
                            </h2>

                        </div>


                        {editingId && (

                            <button
                                type="button"
                                className="secondary-button"
                                onClick={
                                    resetForm
                                }
                            >
                                Cancel Edit
                            </button>

                        )}

                    </div>


                    <form
                        onSubmit={
                            handleSubmit
                        }
                    >

                        <div className="admin-form-grid">

                            {/* TITLE */}

                            <div className="form-group">

                                <label htmlFor="title">
                                    Opportunity Title *
                                </label>

                                <input
                                    id="title"
                                    name="title"
                                    value={
                                        formData.title
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="e.g. AI Research Internship"
                                    required
                                />

                            </div>


                            {/* ORGANIZATION */}

                            <div className="form-group">

                                <label htmlFor="organization">
                                    Organization *
                                </label>

                                <input
                                    id="organization"
                                    name="organization"
                                    value={
                                        formData.organization
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="e.g. Microsoft"
                                    required
                                />

                            </div>


                            {/* TYPE */}

                            <div className="form-group">

                                <label htmlFor="type">
                                    Type *
                                </label>

                                <select
                                    id="type"
                                    name="type"
                                    value={
                                        formData.type
                                    }
                                    onChange={
                                        handleChange
                                    }
                                >

                                    <option value="Internship">
                                        Internship
                                    </option>

                                    <option value="Hackathon">
                                        Hackathon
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

                            </div>


                            {/* DEADLINE */}

                            <div className="form-group">

                                <label htmlFor="deadline">
                                    Deadline
                                </label>

                                <input
                                    id="deadline"
                                    name="deadline"
                                    type="datetime-local"
                                    value={
                                        formData.deadline
                                    }
                                    onChange={
                                        handleChange
                                    }
                                />

                            </div>


                            {/* LOCATION */}

                            <div className="form-group">

                                <label htmlFor="location">
                                    Location
                                </label>

                                <input
                                    id="location"
                                    name="location"
                                    value={
                                        formData.location
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="Remote / Bangalore / Hybrid"
                                />

                            </div>


                            {/* PARTICIPATION */}

                            <div className="form-group">

                                <label htmlFor="participationMode">
                                    Participation Mode
                                </label>

                                <select
                                    id="participationMode"
                                    name="participationMode"
                                    value={
                                        formData.participationMode
                                    }
                                    onChange={
                                        handleChange
                                    }
                                >

                                    <option value="">
                                        Select mode
                                    </option>

                                    <option value="Remote">
                                        Remote
                                    </option>

                                    <option value="On-site">
                                        On-site
                                    </option>

                                    <option value="Hybrid">
                                        Hybrid
                                    </option>

                                </select>

                            </div>


                            {/* TEAM SIZE */}

                            <div className="form-group">

                                <label htmlFor="teamSize">
                                    Team Size
                                </label>

                                <input
                                    id="teamSize"
                                    name="teamSize"
                                    value={
                                        formData.teamSize
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="e.g. 2–4 members"
                                />

                            </div>


                            {/* SOURCE */}

                            <div className="form-group">

                                <label htmlFor="source">
                                    Source *
                                </label>

                                <input
                                    id="source"
                                    name="source"
                                    value={
                                        formData.source
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="Official Website"
                                    required
                                />

                            </div>


                            {/* SOURCE URL */}

                            <div className="form-group">

                                <label htmlFor="sourceUrl">
                                    Source URL *
                                </label>

                                <input
                                    id="sourceUrl"
                                    name="sourceUrl"
                                    type="url"
                                    value={
                                        formData.sourceUrl
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="https://example.com/opportunity"
                                    required
                                />

                            </div>


                            {/* APPLICATION URL */}

                            <div className="form-group">

                                <label htmlFor="applicationLink">
                                    Application Link
                                </label>

                                <input
                                    id="applicationLink"
                                    name="applicationLink"
                                    type="url"
                                    value={
                                        formData.applicationLink
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="https://..."
                                />

                            </div>

                        </div>


                        {/* DESCRIPTION */}

                        <div className="form-group">

                            <label htmlFor="description">
                                Description
                            </label>

                            <textarea
                                id="description"
                                name="description"
                                value={
                                    formData.description
                                }
                                onChange={
                                    handleChange
                                }
                                placeholder="Describe the opportunity, responsibilities, benefits and important details..."
                                rows={6}
                            />

                        </div>


                        {/* SKILLS */}

                        <div className="form-group">

                            <label htmlFor="requiredSkills">
                                Required Skills
                            </label>

                            <input
                                id="requiredSkills"
                                name="requiredSkills"
                                value={
                                    formData.requiredSkills
                                }
                                onChange={
                                    handleChange
                                }
                                placeholder="Python, Machine Learning, SQL"
                            />

                            <small>
                                Separate skills with commas.
                                Use canonical names where possible;
                                Oppora will normalize supported
                                abbreviations.
                            </small>

                        </div>


                        {/* ELIGIBILITY */}

                        <div className="form-group">

                            <label htmlFor="eligibility">
                                Eligibility
                            </label>

                            <textarea
                                id="eligibility"
                                name="eligibility"
                                value={
                                    formData.eligibility
                                }
                                onChange={
                                    handleChange
                                }
                                placeholder="e.g. Open to 2nd–4th year AI/CSE students..."
                                rows={4}
                            />

                        </div>


                        {/* RESOURCES */}

                        <div className="form-group">

                            <label htmlFor="resources">
                                Resource Links
                            </label>

                            <textarea
                                id="resources"
                                name="resources"
                                value={
                                    formData.resources
                                }
                                onChange={
                                    handleChange
                                }
                                placeholder="https://resource1.com, https://resource2.com"
                                rows={3}
                            />

                            <small>
                                Separate links with commas.
                            </small>

                        </div>


                        {/* ACTIONS */}

                        <div className="admin-form-actions">

                            <button
                                type="submit"
                                disabled={
                                    saving
                                }
                            >
                                {saving
                                    ? "Saving..."
                                    : editingId
                                        ? "Update Opportunity"
                                        : "Create Opportunity"}
                            </button>


                            <button
                                type="button"
                                className="secondary-button"
                                onClick={
                                    resetForm
                                }
                            >
                                Cancel
                            </button>

                        </div>

                    </form>

                </section>

            )}


            {/* =========================================
                LOADING
            ========================================= */}

            {loading && (

                <div className="loading-state">

                    Loading opportunities...

                </div>

            )}


            {/* =========================================
                EMPTY
            ========================================= */}

            {!loading &&
                opportunities.length === 0 && (

                    <div className="empty-state">

                        <h2>
                            No active opportunities
                        </h2>

                        <p>
                            Create your first opportunity
                            using the button above.
                        </p>

                    </div>

                )}


            {/* =========================================
                LIST
            ========================================= */}

            {!loading &&
                opportunities.length > 0 && (

                    <div className="admin-opportunity-list">

                        {opportunities.map(
                            opportunity => {

                                const daysRemaining =
                                    getDaysRemaining(
                                        opportunity.deadline
                                    );


                                return (

                                    <article
                                        key={
                                            opportunity._id
                                        }
                                        className="admin-opportunity-card"
                                    >

                                        <div className="admin-opportunity-main">

                                            <div className="admin-opportunity-top">

                                                <div className="opportunity-detail-meta">

                                                    <span className="opportunity-type">
                                                        {
                                                            opportunity.type
                                                        }
                                                    </span>

                                                    <span className="opportunity-status active">
                                                        {
                                                            opportunity.status
                                                        }
                                                    </span>

                                                </div>


                                                <span className="admin-opportunity-date">
                                                    Created{" "}
                                                    {new Date(
                                                        opportunity.createdAt
                                                    ).toLocaleDateString()}
                                                </span>

                                            </div>


                                            <h2>
                                                {
                                                    opportunity.title
                                                }
                                            </h2>


                                            <p className="admin-opportunity-organization">
                                                {
                                                    opportunity.organization
                                                }
                                            </p>


                                            <p className="admin-opportunity-description">

                                                {
                                                    opportunity.description ||
                                                    "No description provided."
                                                }

                                            </p>


                                            {/* SKILLS */}

                                            {(
                                                opportunity.requiredSkills ||
                                                []
                                            ).length > 0 && (

                                                <div className="skills-list">

                                                    {opportunity.requiredSkills.map(
                                                        skill => (

                                                            <span
                                                                key={
                                                                    skill
                                                                }
                                                                className="skill-badge"
                                                            >
                                                                {skill}
                                                            </span>

                                                        )
                                                    )}

                                                </div>

                                            )}

                                        </div>


                                        <div className="admin-opportunity-side">

                                            <div className="admin-opportunity-info">

                                                <span>
                                                    Deadline
                                                </span>

                                                <strong>
                                                    {
                                                        formatDeadline(
                                                            opportunity.deadline
                                                        )
                                                    }
                                                </strong>


                                                {daysRemaining !==
                                                    null && (

                                                    <small
                                                        className={
                                                            daysRemaining <= 3
                                                                ? "deadline-danger"
                                                                : daysRemaining <= 7
                                                                    ? "deadline-warning"
                                                                    : ""
                                                        }
                                                    >
                                                        {
                                                            daysRemaining < 0
                                                                ? "Deadline passed"
                                                                : daysRemaining === 0
                                                                    ? "Due today"
                                                                    : `${daysRemaining} day${
                                                                        daysRemaining === 1
                                                                            ? ""
                                                                            : "s"
                                                                    } remaining`
                                                        }
                                                    </small>

                                                )}

                                            </div>


                                            <div className="admin-opportunity-actions">

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleEdit(
                                                            opportunity
                                                        )
                                                    }
                                                >
                                                    Edit
                                                </button>


                                                <button
                                                    type="button"
                                                    className="secondary-button"
                                                    disabled={
                                                        actionLoading ===
                                                        opportunity._id
                                                    }
                                                    onClick={() =>
                                                        handleClose(
                                                            opportunity._id
                                                        )
                                                    }
                                                >
                                                    {actionLoading ===
                                                        opportunity._id
                                                        ? "Working..."
                                                        : "Close"}
                                                </button>


                                                <button
                                                    type="button"
                                                    className="danger-outline-button"
                                                    disabled={
                                                        actionLoading ===
                                                        opportunity._id
                                                    }
                                                    onClick={() =>
                                                        handleDelete(
                                                            opportunity._id
                                                        )
                                                    }
                                                >
                                                    Delete
                                                </button>

                                            </div>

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


export default AdminOpportunities;