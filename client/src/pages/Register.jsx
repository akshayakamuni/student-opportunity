import {
    useState
} from "react";

import {
    Link,
    useNavigate
} from "react-router-dom";

import {
    registerUser
} from "../services/authService";

import {
    normalizeSkills
} from "../utils/skillNormalizer";


function Register() {

    const navigate =
        useNavigate();

    const [
        formData,
        setFormData
    ] = useState({
        name: "",
        email: "",
        password: "",
        branch: "",
        year: "",
        skills: "",
        interests: "",
        preferredRoles: ""
    });

    const [
        error,
        setError
    ] = useState("");

    const [
        success,
        setSuccess
    ] = useState("");

    const [
        loading,
        setLoading
    ] = useState(false);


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


    function convertToArray(value) {

        return value
            .split(",")
            .map(
                item =>
                    item.trim()
            )
            .filter(Boolean);
    }


    async function handleSubmit(event) {

        event.preventDefault();

        setError("");
        setSuccess("");

        setLoading(true);

        try {

            const payload = {

                name:
                    formData.name.trim(),

                email:
                    formData.email
                        .trim()
                        .toLowerCase(),

                password:
                    formData.password,

                branch:
                    formData.branch.trim(),

                year:
                    Number(
                        formData.year
                    ),

                skills:
                    normalizeSkills(
                        convertToArray(
                            formData.skills
                        )
                    ),

                interests:
                    normalizeSkills(
                        convertToArray(
                            formData.interests
                        )
                    ),

                preferredRoles:
                    normalizeSkills(
                        convertToArray(
                            formData.preferredRoles
                        )
                    )
            };


            await registerUser(payload);


            /*
            ==================================================
            IMPORTANT

            Do NOT automatically send the user to login.

            The user must verify their email first.
            ==================================================
            */

            navigate(
                "/verify-email",
                {
                    state: {
                        email:
                            payload.email
                    }
                }
            );

        } catch (error) {

            console.error(
                "Registration failed:",
                error
            );

            const message =
                error.response?.data?.message ||
                "Registration failed. Please try again.";

            setError(message);

        } finally {

            setLoading(false);

        }
    }


    return (

        <div className="register-page">

            <div className="register-container">

                <div className="register-card">

                    <h1>
                        Create Account
                    </h1>

                    <p>
                        Build your profile to get
                        personalized opportunities.
                    </p>


                    {/* ERROR */}

                    {error && (

                        <div
                            className="error-message"
                            role="alert"
                        >
                            {error}
                        </div>

                    )}


                    {/* SUCCESS */}

                    {success && (

                        <div
                            className="success-message"
                            role="status"
                        >
                            {success}
                        </div>

                    )}


                    <form
                        onSubmit={
                            handleSubmit
                        }
                    >

                        {/* NAME */}

                        <div className="form-group">

                            <label htmlFor="name">
                                Name
                            </label>

                            <input
                                id="name"
                                name="name"
                                type="text"
                                value={
                                    formData.name
                                }
                                onChange={
                                    handleChange
                                }
                                placeholder="Your full name"
                                required
                                autoComplete="name"
                            />

                        </div>


                        {/* EMAIL */}

                        <div className="form-group">

                            <label htmlFor="email">
                                Email
                            </label>

                            <input
                                id="email"
                                name="email"
                                type="email"
                                value={
                                    formData.email
                                }
                                onChange={
                                    handleChange
                                }
                                placeholder="you@example.com"
                                required
                                autoComplete="email"
                            />

                            <small>
                                Use an inbox you can
                                open. We will send a
                                verification link to
                                this address.
                            </small>

                        </div>


                        {/* PASSWORD */}

                        <div className="form-group">

                            <label htmlFor="password">
                                Password
                            </label>

                            <input
                                id="password"
                                name="password"
                                type="password"
                                value={
                                    formData.password
                                }
                                onChange={
                                    handleChange
                                }
                                placeholder="Create a password"
                                required
                                minLength={6}
                                autoComplete="new-password"
                            />

                        </div>


                        {/* BRANCH */}

                        <div className="form-group">

                            <label htmlFor="branch">
                                Branch
                            </label>

                            <input
                                id="branch"
                                name="branch"
                                type="text"
                                value={
                                    formData.branch
                                }
                                onChange={
                                    handleChange
                                }
                                placeholder="e.g. AI, CSE"
                            />

                        </div>


                        {/* YEAR */}

                        <div className="form-group">

                            <label htmlFor="year">
                                Year
                            </label>

                            <select
                                id="year"
                                name="year"
                                value={
                                    formData.year
                                }
                                onChange={
                                    handleChange
                                }
                                required
                            >

                                <option value="">
                                    Select year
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


                        {/* SKILLS */}

                        <div className="form-group">

                            <label htmlFor="skills">
                                Skills
                            </label>

                            <input
                                id="skills"
                                name="skills"
                                type="text"
                                value={
                                    formData.skills
                                }
                                onChange={
                                    handleChange
                                }
                                placeholder="Python, React, SQL"
                            />

                            <small>
                                Separate skills
                                with commas.
                            </small>

                        </div>


                        {/* INTERESTS */}

                        <div className="form-group">

                            <label htmlFor="interests">
                                Interests
                            </label>

                            <input
                                id="interests"
                                name="interests"
                                type="text"
                                value={
                                    formData.interests
                                }
                                onChange={
                                    handleChange
                                }
                                placeholder="AI, Web Development"
                            />

                            <small>
                                Separate interests
                                with commas.
                            </small>

                        </div>


                        {/* PREFERRED ROLES */}

                        <div className="form-group">

                            <label htmlFor="preferredRoles">
                                Preferred Roles
                            </label>

                            <input
                                id="preferredRoles"
                                name="preferredRoles"
                                type="text"
                                value={
                                    formData.preferredRoles
                                }
                                onChange={
                                    handleChange
                                }
                                placeholder="ML Intern, Software Intern"
                            />

                            <small>
                                Separate roles
                                with commas.
                            </small>

                        </div>


                        {/* SUBMIT */}

                        <button
                            type="submit"
                            disabled={loading}
                        >
                            {loading
                                ? "Creating Account..."
                                : "Create Account"}
                        </button>

                    </form>


                    <p className="auth-switch">

                        Already have an account?{" "}

                        <Link to="/login">
                            Sign in
                        </Link>

                    </p>

                </div>

            </div>

        </div>
    );
}


export default Register;