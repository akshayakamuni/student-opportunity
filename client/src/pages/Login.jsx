import {
    useState
} from "react";

import {
    Link,
    useNavigate
} from "react-router-dom";

import {
    useAuth
} from "../context/AuthContext";

import {
    resendVerificationEmail
} from "../services/authService";


function Login() {

    const navigate =
        useNavigate();


    const {
        login
    } = useAuth();


    const [
        formData,
        setFormData
    ] = useState({

        email: "",

        password: ""

    });


    const [
        error,
        setError
    ] = useState("");


    const [
        resendMessage,
        setResendMessage
    ] = useState("");


    const [
        loading,
        setLoading
    ] = useState(false);


    const [
        resending,
        setResending
    ] = useState(false);


    const [
        needsVerification,
        setNeedsVerification
    ] = useState(false);


    /*
    ==================================================
    HANDLE INPUT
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


        /*
        Clear verification UI if
        user changes the email.
        */

        if (
            name === "email"
        ) {

            setNeedsVerification(
                false
            );

            setResendMessage(
                ""
            );
        }
    }


    /*
    ==================================================
    LOGIN
    ==================================================
    */

    async function handleSubmit(
        event
    ) {

        event.preventDefault();


        setError("");
        setResendMessage("");
        setNeedsVerification(false);
        setLoading(true);


        try {

            await login(
                formData
            );


            navigate(
                "/dashboard"
            );


        } catch (loginError) {

            console.error(
                "Login failed:",
                loginError
            );


            const responseStatus =
                loginError.response?.status;


            const message =
                loginError.response?.data?.message ||
                loginError.message ||
                "Login failed. Please check your email and password.";


            /*
            ------------------------------------------
            UNVERIFIED ACCOUNT
            ------------------------------------------
            */

            if (
                responseStatus === 403 ||
                message
                    .toLowerCase()
                    .includes(
                        "verify your email"
                    )
            ) {

                setNeedsVerification(
                    true
                );


                setError(
                    "Your account exists, but your email has not been verified yet."
                );


                return;
            }


            setError(
                message
            );

        } finally {

            setLoading(
                false
            );
        }
    }


    /*
    ==================================================
    RESEND VERIFICATION
    ==================================================
    */

    async function handleResendVerification() {

        const email =
            formData.email
                .trim()
                .toLowerCase();


        if (!email) {

            setResendMessage(
                "Please enter your email address first."
            );

            return;
        }


        setResending(
            true
        );

        setResendMessage("");


        try {

            const data =
                await resendVerificationEmail(
                    email
                );


            setResendMessage(
                data?.message ||
                "A new verification email has been sent."
            );


        } catch (resendError) {

            console.error(
                "Resend verification failed:",
                resendError
            );


            setResendMessage(
                resendError.response?.data?.message ||
                "Unable to resend the verification email."
            );

        } finally {

            setResending(
                false
            );
        }
    }


    return (

        <div className="login-page">

            <div className="login-container">

                <div className="login-card">

                    <h1>
                        Welcome Back
                    </h1>


                    <p>
                        Sign in to your
                        Student Opportunity
                        Platform account.
                    </p>


                    {/* =================================
                        ERROR
                    ================================= */}

                    {error && (

                        <div
                            className="error-message"
                            role="alert"
                        >
                            {error}
                        </div>

                    )}


                    {/* =================================
                        VERIFICATION HELP
                    ================================= */}

                    {needsVerification && (

                        <div className="verification-login-box">

                            <p>
                                Your account has been
                                registered successfully,
                                but you need to verify
                                your email before signing in.
                            </p>


                            <button
                                type="button"
                                className="secondary-button"
                                onClick={
                                    handleResendVerification
                                }
                                disabled={
                                    resending
                                }
                            >

                                {resending
                                    ? "Sending Verification Email..."
                                    : "Resend Verification Email"}

                            </button>


                            {resendMessage && (

                                <p
                                    className={
                                        resendMessage
                                            .toLowerCase()
                                            .includes(
                                                "sent"
                                            )
                                            ? "resend-message success"
                                            : "resend-message error"
                                    }
                                >
                                    {resendMessage}
                                </p>

                            )}


                            <Link
                                to="/verify-email"
                                state={{
                                    email:
                                        formData.email
                                }}
                                className="verification-page-link"
                            >
                                Open Email Verification Page
                            </Link>

                        </div>

                    )}


                    {/* =================================
                        FORM
                    ================================= */}

                    <form
                        onSubmit={
                            handleSubmit
                        }
                    >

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
                                placeholder="Enter your email"
                                autoComplete="email"
                                required
                            />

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
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                required
                            />

                        </div>


                        {/* FORGOT PASSWORD */}

                        <div className="forgot-password-link">

                            <Link
                                to="/forgot-password"
                            >
                                Forgot Password?
                            </Link>

                        </div>


                        {/* SIGN IN */}

                        <button
                            type="submit"
                            disabled={
                                loading
                            }
                        >

                            {loading
                                ? "Signing in..."
                                : "Sign In"}

                        </button>

                    </form>


                    {/* =================================
                        REGISTER
                    ================================= */}

                    <p className="auth-switch">

                        Don't have an account?{" "}

                        <Link
                            to="/register"
                        >
                            Create one
                        </Link>

                    </p>

                </div>

            </div>

        </div>

    );
}


export default Login;