import {
    useCallback,
    useEffect,
    useState
} from "react";

import {
    getProfile,
    updateProfile,
    uploadResume
} from "../services/userService";

import {
    useAuth
} from "../context/AuthContext";

import {
    normalizeSkills
} from "../utils/skillNormalizer";

function Profile() {
    const {
        user,
        setUser
    } = useAuth();

    const [
        formData,
        setFormData
    ] = useState({
        name: "",
        username: "",
        branch: "",
        year: "",
        skills: "",
        interests: "",
        preferredRoles: ""
    });

    const [
        selectedResume,
        setSelectedResume
    ] = useState(null);

    const [
        loading,
        setLoading
    ] = useState(true);

    const [
        saving,
        setSaving
    ] = useState(false);

    const [
        uploading,
        setUploading
    ] = useState(false);

    const [
        message,
        setMessage
    ] = useState("");

    const [
        error,
        setError
    ] = useState("");

    const loadProfile =
        useCallback(
            async () => {
                try {
                    setLoading(true);
                    setError("");

                    const data =
                        await getProfile();

                    const currentUser =
                        data.user || data;

                    setFormData({
                        name:
                            currentUser.name ||
                            "",

                        username:
                            currentUser.username ||
                            "",

                        branch:
                            currentUser.branch ||
                            "",

                        year:
                            currentUser.year
                                ? String(
                                    currentUser.year
                                )
                                : "",

                        skills:
                            (
                                currentUser.skills ||
                                []
                            ).join(", "),

                        interests:
                            (
                                currentUser.interests ||
                                []
                            ).join(", "),

                        preferredRoles:
                            (
                                currentUser.preferredRoles ||
                                []
                            ).join(", ")
                    });

                    setUser(
                        currentUser
                    );

                    localStorage.setItem(
                        "user",
                        JSON.stringify(
                            currentUser
                        )
                    );
                } catch (error) {
                    console.error(
                        "Failed to load profile:",
                        error
                    );

                    setError(
                        error.response?.data?.message ||
                        "Failed to load profile."
                    );
                } finally {
                    setLoading(false);
                }
            },
            [setUser]
        );

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        loadProfile();
    }, [loadProfile]);

    function handleChange(event) {
        const {
            name,
            value
        } = event.target;

        setFormData(
            previous => ({
                ...previous,
                [name]: value
            })
        );
    }

    function convertToArray(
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

    async function handleSave(
        event
    ) {
        event.preventDefault();

        try {
            setSaving(true);
            setMessage("");
            setError("");

            const data =
                await updateProfile({
                    name:
                        formData.name,

                    username:
                        formData.username,

                    branch:
                        formData.branch,

                    year:
                        Number(
                            formData.year
                        ),

                    skills:
                        normalizeSkills(convertToArray(formData.skills)),

                    interests:
                        normalizeSkills(convertToArray(formData.interests)),

                    preferredRoles:
                        normalizeSkills(convertToArray(formData.preferredRoles))
                });

            const updatedUser =
                data.user || data;

            setUser(
                updatedUser
            );

            localStorage.setItem(
                "user",
                JSON.stringify(
                    updatedUser
                )
            );

            setMessage(
                "Profile updated successfully."
            );
        } catch (error) {
            console.error(
                "Profile update failed:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to update profile."
            );
        } finally {
            setSaving(false);
        }
    }

    function handleResumeSelect(
        event
    ) {
        const file =
            event.target.files?.[0];

        if (!file) {
            return;
        }

        const allowedTypes = [
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ];

        if (
            !allowedTypes.includes(
                file.type
            )
        ) {
            setError(
                "Please select a PDF, DOC, or DOCX file."
            );

            event.target.value = "";
            return;
        }

        const maxSize =
            5 * 1024 * 1024;

        if (file.size > maxSize) {
            setError(
                "Resume must be smaller than 5 MB."
            );

            event.target.value = "";
            return;
        }

        setError("");
        setMessage("");

        setSelectedResume(
            file
        );
    }

    async function handleResumeUpload() {
        if (!selectedResume) {
            setError(
                "Please select a resume first."
            );

            return;
        }

        try {
            setUploading(true);
            setError("");
            setMessage("");

            const data =
                await uploadResume(
                    selectedResume
                );

            if (data.user) {
                setUser(
                    data.user
                );

                localStorage.setItem(
                    "user",
                    JSON.stringify(
                        data.user
                    )
                );
            }

            setMessage(
                data.message ||
                "Resume uploaded successfully."
            );

            setSelectedResume(
                null
            );
        } catch (error) {
            console.error(
                "Resume upload failed:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Resume upload failed."
            );
        } finally {
            setUploading(false);
        }
    }

    if (loading) {
        return (
            <div className="loading-state">
                Loading profile...
            </div>
        );
    }

    return (
        <div className="profile-page">

            <div className="page-header">

                <span className="section-kicker">
                    PROFILE
                </span>

                <h1>
                    My Profile
                </h1>

                <p>
                    Keep your profile updated
                    for better recommendations.
                </p>

            </div>

            {message && (
                <div className="success-message">
                    {message}
                </div>
            )}

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <section className="profile-card">

                <div className="profile-summary">

                    <div className="profile-avatar">
                        {(
                            user?.name ||
                            "S"
                        )
                            .charAt(0)
                            .toUpperCase()}
                    </div>

                    <div>
                        <h2>
                            {
                                user?.name ||
                                "Student"
                            }
                        </h2>

                        <p>
                            {
                                user?.email
                            }
                        </p>
                    </div>

                </div>

                <form
                    onSubmit={
                        handleSave
                    }
                >

                    <div className="form-group">
                        <label>
                            Name
                        </label>

                        <input
                            name="name"
                            value={
                                formData.name
                            }
                            onChange={
                                handleChange
                            }
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="profile-username">
                            Username
                        </label>

                        <input
                            id="profile-username"
                            name="username"
                            type="text"
                            value={
                                formData.username
                            }
                            onChange={
                                handleChange
                            }
                            placeholder="Choose a username"
                            minLength={3}
                            maxLength={30}
                            pattern="[A-Za-z0-9._-]+"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>
                            Branch
                        </label>

                        <input
                            name="branch"
                            value={
                                formData.branch
                            }
                            onChange={
                                handleChange
                            }
                        />
                    </div>

                    <div className="form-group">
                        <label>
                            Year
                        </label>

                        <select
                            name="year"
                            value={
                                formData.year
                            }
                            onChange={
                                handleChange
                            }
                        >
                            <option value="">
                                Select Year
                            </option>

                            <option value="1">
                                1st Year
                            </option>

                            <option value="2">
                                2nd Year
                            </option>

                            <option value="3">
                                3rd Year
                            </option>

                            <option value="4">
                                4th Year
                            </option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>
                            Skills
                        </label>

                        <input
                            name="skills"
                            value={
                                formData.skills
                            }
                            onChange={
                                handleChange
                            }
                            placeholder="Python, React, SQL"
                        />
                    </div>

                    <div className="form-group">
                        <label>
                            Interests
                        </label>

                        <input
                            name="interests"
                            value={
                                formData.interests
                            }
                            onChange={
                                handleChange
                            }
                            placeholder="AI, Web Development"
                        />
                    </div>

                    <div className="form-group">
                        <label>
                            Preferred Roles
                        </label>

                        <input
                            name="preferredRoles"
                            value={
                                formData.preferredRoles
                            }
                            onChange={
                                handleChange
                            }
                            placeholder="ML Intern, Software Intern"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={
                            saving
                        }
                    >
                        {saving
                            ? "Saving..."
                            : "Save Profile"}
                    </button>

                </form>

            </section>

            <section className="profile-card">

                <h2>
                    Resume
                </h2>

                <p>
                    PDF, DOC and DOCX files
                    up to 5 MB.
                </p>

                <div className="resume-upload-area">

                    <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={
                            handleResumeSelect
                        }
                        disabled={
                            uploading
                        }
                    />

                    {selectedResume && (
                        <div className="selected-resume">

                            <strong>
                                {
                                    selectedResume.name
                                }
                            </strong>

                            <span>
                                {" "}
                                {(
                                    selectedResume.size /
                                    1024 /
                                    1024
                                ).toFixed(2)}{" "}
                                MB
                            </span>

                        </div>
                    )}

                    <button
                        type="button"
                        onClick={
                            handleResumeUpload
                        }
                        disabled={
                            uploading ||
                            !selectedResume
                        }
                    >
                        {uploading
                            ? "Uploading..."
                            : "Upload Resume"}
                    </button>

                </div>

            </section>

        </div>
    );
}

export default Profile;