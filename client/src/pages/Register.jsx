import {
    useState
} from "react";

import {
    Link,
    useNavigate
} from "react-router-dom";

import {
    registerUser,
    checkUsername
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

        username: "",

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
        loading,
        setLoading
    ] = useState(false);


    const [
        usernameStatus,
        setUsernameStatus
    ] = useState({

        checking: false,

        available: null,

        message: ""
    });


    function handleChange(event) {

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


        if (
            name === "username"
        ) {

            setUsernameStatus({
                checking: false,
                available: null,
                message: ""
            });
        }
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


    async function handleUsernameBlur() {

        const username =
            formData.username
                .trim();


        if (!username) {

            setUsernameStatus({
                checking: false,
                available: null,
                message: ""
            });

            return;
        }


        if (
            username.length < 3
        ) {

            setUsernameStatus({
                checking: false,
                available: false,
                message:
                    "Username must be at least 3 characters."
            });

            return;
        }


        if (
            username.length > 30
        ) {

            setUsernameStatus({
                checking: false,
                available: false,
                message:
                    "Username must be 30 characters or less."
            });

            return;
        }


        setUsernameStatus({
            checking: true,
            available: null,
            message:
                "Checking availability..."
        });


        try {

            const data =
                await checkUsername(
                    username
                );


            setUsernameStatus({

                checking: false,

                available:
                    data.available,

                message:
                    data.message
            });

        } catch (error) {

            console.error(
                "Username check failed:",
                error
            );


            setUsernameStatus({

                checking: false,

                available: false,

                message:
                    "Unable to check username."
            });
        }
    }


    async function handleSubmit(
        event
    ) {

        event.preventDefault();

        setError("");

        setLoading(true);


        try {

            /*
            ----------------------------------------
            FINAL USERNAME CHECK
            ----------------------------------------
            */

            const username =
                formData.username
                    .trim()
                    .toLowerCase();


            if (!username) {

                setError(
                    "Please enter a username."
                );

                setLoading(false);

                return;
            }


            /*
            The final check happens at submit time
            as well, so the user cannot bypass the
            availability check.
            */

            const usernameData =
                await checkUsername(
                    username
                );


            if (
                !usernameData.available
            ) {

                setUsernameStatus({

                    checking: false,

                    available: false,

                    message:
                        usernameData.message
                });

                setError(
                    usernameData.message
                );

                setLoading(false);

                return;
            }


            /*
            ----------------------------------------
            PAYLOAD
            ----------------------------------------
            */

            const payload = {

                name:
                    formData.name
                        .trim(),

                username:

                    username,

                email:
                    formData.email
                        .trim()
                        .toLowerCase(),

                password:
                    formData.password,

                branch:
                    formData.branch
                        .trim(),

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


            await registerUser(
                payload
            );


            /*
            ----------------------------------------
            EMAIL VERIFICATION PAGE
            ----------------------------------------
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


            setError(
                message
            );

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


                    {error && (

                        <div
                            className="error-message"
                            role="alert"
                        >
                            {error}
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


                        {/* USERNAME */}

                        <div className="form-group">

                            <label htmlFor="username">
                                Username
                            </label>

                            <input
                                id="username"
                                name="username"
                                type="text"
                                value={
                                    formData.username
                                }
                                onChange={
                                    handleChange
                                }
                                onBlur={
                                    handleUsernameBlur
                                }
                                placeholder="Choose a username"
                                minLength={3}
                                maxLength={30}
                                autoComplete="username"
                                required
                            />


                            {usernameStatus.checking && (

                                <small className="username-checking">
                                    Checking username...
                                </small>

                            )}


                            {!usernameStatus.checking &&
                                usernameStatus.available === true && (

                                    <small className="username-available">
                                        ✓ {
                                            usernameStatus.message
                                        }
                                    </small>

                                )}


                            {!usernameStatus.checking &&
                                usernameStatus.available === false && (

                                    <small className="username-taken">
                                        ✕ {
                                            usernameStatus.message
                                        }
                                    </small>

                                )}


                            {!usernameStatus.message && (

                                <small>
                                    3–30 characters. Letters,
                                    numbers, dots, underscores
                                    and hyphens only.
                                </small>

                            )}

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
                                We will send a verification
                                link to this email.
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
                                Separate skills with commas.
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
                                Separate interests with commas.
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
                                Separate roles with commas.
                            </small>

                        </div>


                        {/* SUBMIT */}

                        <button
                            type="submit"
                            disabled={
                                loading ||
                                usernameStatus.checking
                            }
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